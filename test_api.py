import json
import urllib.request
import urllib.error

# We need a token first
auth_data = json.dumps({'username': 'landlord1', 'password': 'password123'}).encode('utf-8')
req = urllib.request.Request('http://127.0.0.1:8000/api/auth/login/', data=auth_data, headers={'Content-Type': 'application/json'})
try:
    resp = urllib.request.urlopen(req)
    token = json.loads(resp.read())['access']
    
    payload = {
        'title': 'Test',
        'description': 'Test',
        'rent_price': 45000,
        'distance_km': 1.5,
        'location': 'Test',
        'beds': 2,
        'baths': 1,
        'has_wifi': False,
        'has_parking': False,
        'has_water': False
    }
    req2 = urllib.request.Request('http://127.0.0.1:8000/api/properties/create/', data=json.dumps(payload).encode('utf-8'), headers={'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token})
    resp2 = urllib.request.urlopen(req2)
    print(resp2.read().decode('utf-8'))
except urllib.error.HTTPError as e:
    print('ERROR:', e.code)
    print(e.read().decode('utf-8'))
