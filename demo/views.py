import json
from pathlib import Path
from django.shortcuts import render


def demo_context(asset_prefix='/static/'):
    data = json.loads((Path(__file__).parent / 'data' / 'scenarios.json').read_text(encoding='utf-8'))
    linked = [{**data['people'][link['recipient']], 'relation': link['relation']}
              for link in data['links'] if link['owner'] == 'ana']
    return {'asset_prefix': asset_prefix, 'scenario': data, 'brand': data['brand'],
            'personal': data['people']['ana'], 'professional': data['people']['isabel'],
            'linked': linked}


def index(request):
    return render(request, 'base.html', demo_context())
