import { execFileSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'

export function account(role){
 const name='f3-'+randomUUID()
 const secret=randomUUID()
 execFileSync('../backend/.venv/bin/python',['manage.py','shell','-c',`
import os
from django.conf import settings
from django.contrib.auth import get_user_model
from accounts.models import Membership
if settings.SETTINGS_MODULE != 'config.dev_settings' or os.environ.get('CI') != 'true':
    raise RuntimeError('Isolated CI database required')
person=get_user_model().objects.create_user(username=os.environ['FIXTURE_NAME'],password=os.environ['FIXTURE_SECRET'])
Membership.objects.create(user=person,organization_id=1,role=os.environ['FIXTURE_ROLE'])
`],{cwd:'../backend',env:{...process.env,FIXTURE_NAME:name,FIXTURE_SECRET:secret,FIXTURE_ROLE:role}})
 return {name,secret}
}
