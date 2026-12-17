from pathlib import Path
from shutil import copytree
from zipfile import ZipFile, ZIP_DEFLATED
from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.template.loader import render_to_string
from demo.views import demo_context


class Command(BaseCommand):
    help = 'Exporta la demostración autónoma a dist/ con rutas relativas.'

    def add_arguments(self, parser):
        parser.add_argument('--output', default='dist')
        parser.add_argument('--zip', action='store_true', help='Actualiza demostrador-estatico.zip junto al proyecto.')

    def handle(self, *args, **options):
        output = (settings.BASE_DIR / options['output']).resolve()
        if output == settings.BASE_DIR or settings.BASE_DIR not in output.parents:
            raise CommandError('El destino debe ser un subdirectorio del proyecto.')
        if output.parts[len(settings.BASE_DIR.parts)] in {'static', 'templates', 'demo', 'vitallive', '.venv', 'tests'}:
            raise CommandError('El destino no puede sobrescribir fuentes del proyecto.')
        output.mkdir(parents=True, exist_ok=True)
        html = render_to_string('base.html', demo_context('./static/'))
        (output / 'index.html').write_text(html, encoding='utf-8')
        (output / '.nojekyll').touch()
        copytree(settings.BASE_DIR / 'static', output / 'static', dirs_exist_ok=True)
        self.stdout.write(self.style.SUCCESS(f'Demostración exportada: {output}'))
        if options['zip']:
            archive = settings.BASE_DIR / 'demostrador-estatico.zip'
            with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as bundle:
                for source in sorted(output.rglob('*')):
                    if source.is_file():
                        bundle.write(source, source.relative_to(output).as_posix())
            self.stdout.write(self.style.SUCCESS(f'ZIP actualizado: {archive}'))
