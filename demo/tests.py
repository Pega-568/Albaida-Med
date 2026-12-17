import json
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from shutil import copytree
from django.conf import settings
from django.core.management import call_command
from django.core.management.base import CommandError
from django.test import SimpleTestCase
from .views import demo_context


class DemonstrationTests(SimpleTestCase):
    def test_django_renders_without_database_or_cookies(self):
        response = self.client.get('/')
        self.assertEqual(response.status_code, 200)
        self.assertFalse(response.cookies)
        self.assertContains(response, 'Hola, Ana')
        self.assertContains(response, 'id="demo-data"')
        self.assertContains(response, '/static/css/styles.css')

    def test_scenario_consistency(self):
        data = demo_context()['scenario']
        self.assertEqual(data['people']['ana']['age'], 48)
        self.assertEqual(len(data['links']), 2)
        for link in data['links']:
            self.assertEqual(link['owner'], 'ana')
            self.assertIn(link['recipient'], data['people'])
            self.assertEqual(set(data['permissions'][link['recipient']]), set(data['metrics']) | {'controls'})
        from datetime import datetime
        start = datetime.fromisoformat(data['simulation']['start'])
        records = data['initialRecords']
        self.assertTrue(all(datetime.fromisoformat(r['at']) <= start for r in records))
        previous = start
        for event in data['simulation']['events']:
            moment = datetime.fromisoformat(event['at'])
            self.assertGreater(moment, previous)
            previous = moment
            for record in event['records']:
                self.assertEqual(record['at'], event['at'])
                self.assertIn(record['indicator'], data['metrics'])
                self.assertEqual(record['unit'], data['metrics'][record['indicator']]['unit'])
                self.assertEqual(record['personId'], 'ana')
                self.assertEqual(record['deviceId'], data['device']['id'])
            records = records + event['records']
        self.assertEqual(len({r['id'] for r in records}), len(records))
        self.assertEqual(set(r['indicator'] for r in records), set(data['metrics']))

    def test_brand_has_single_configuration(self):
        data = demo_context()
        self.assertEqual(data['brand'], data['scenario']['brand'])
        self.assertTrue(data['brand']['name'])
        self.assertEqual(data['brand']['version'], '0.3.0')
        self.assertEqual(data['personal'], data['scenario']['people']['ana'])

    def test_export_is_relative_and_self_contained(self):
        with TemporaryDirectory(dir=settings.BASE_DIR) as directory:
            call_command('export_static', output=directory, verbosity=0)
            root = Path(directory)
            html = (root / 'index.html').read_text(encoding='utf-8')
            self.assertIn('./static/css/styles.css', html)
            self.assertIn('./static/js/app.js', html)
            self.assertNotIn('href="/static', html)
            self.assertTrue((root / 'static/js/app.js').exists())
            self.assertTrue((root / 'static/js/simulation.js').exists())
            self.assertLess(html.index('js/simulation.js'), html.index('js/app.js'))
            self.assertTrue((root / '.nojekyll').exists())
            self.assertNotIn('fetch(', (root / 'static/js/app.js').read_text(encoding='utf-8'))

    def test_export_protects_source_and_parent_directories(self):
        for destination in ['.', '..', 'static', 'templates', 'demo', '.venv']:
            with self.subTest(destination=destination), self.assertRaises(CommandError):
                call_command('export_static', output=destination)

    def test_zip_matches_exported_files(self):
        # El archivo de entrega real no se modifica en una prueba.
        with TemporaryDirectory(dir=settings.BASE_DIR) as directory:
            root = Path(directory)
            copytree(settings.BASE_DIR / 'static', root / 'static')
            with self.settings(BASE_DIR=root):
                call_command('export_static', zip=True, verbosity=0)
            output = root / 'dist'
            with ZipFile(root / 'demostrador-estatico.zip') as archive:
                actual = {file.relative_to(output).as_posix() for file in output.rglob('*') if file.is_file()}
                self.assertEqual(set(archive.namelist()), actual)
                self.assertIn('static/js/simulation.js', actual)
                self.assertIsNone(archive.testzip())
                for name in archive.namelist():
                    self.assertEqual(archive.read(name), (output / name).read_bytes())
