'use client';

import { Card } from '@matix/components/card';
import { Button } from '@matix/components/button';

export function CardDefault() {
  return (
    <div style={{ maxWidth: 380 }}>
      <Card>
        <Card.Header>
          <Card.Title>Project Alpha</Card.Title>
          <Card.Description>A brief summary of the project.</Card.Description>
        </Card.Header>
        <Card.Body>Card body content goes here.</Card.Body>
      </Card>
    </div>
  );
}
export const CardDefaultCode = `import { Card } from '@matix/components/card';

<Card>
  <Card.Header>
    <Card.Title>Project Alpha</Card.Title>
    <Card.Description>A brief summary of the project.</Card.Description>
  </Card.Header>
  <Card.Body>
    <p>Card body content goes here.</p>
  </Card.Body>
</Card>`;

export function CardVariants() {
  return (
    <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ width: 200 }}>
        <Card variant="default">
          <Card.Header>
            <Card.Title>Default</Card.Title>
          </Card.Header>
          <Card.Body>Bordered card</Card.Body>
        </Card>
      </div>
      <div style={{ width: 200 }}>
        <Card variant="elevated">
          <Card.Header>
            <Card.Title>Elevated</Card.Title>
          </Card.Header>
          <Card.Body>Shadow card</Card.Body>
        </Card>
      </div>
      <div style={{ width: 200 }}>
        <Card variant="ghost">
          <Card.Header>
            <Card.Title>Ghost</Card.Title>
          </Card.Header>
          <Card.Body>No border</Card.Body>
        </Card>
      </div>
    </div>
  );
}
export const CardVariantsCode = `<Card variant="default">
  <Card.Header><Card.Title>Default</Card.Title></Card.Header>
  <Card.Body>Bordered card</Card.Body>
</Card>
<Card variant="elevated">
  <Card.Header><Card.Title>Elevated</Card.Title></Card.Header>
  <Card.Body>Shadow card</Card.Body>
</Card>
<Card variant="ghost">
  <Card.Header><Card.Title>Ghost</Card.Title></Card.Header>
  <Card.Body>No border</Card.Body>
</Card>`;

export function CardStructured() {
  return (
    <div style={{ maxWidth: 400 }}>
      <Card>
        <Card.Header>
          <Card.Title>Team Settings</Card.Title>
          <Card.Description>Manage your team members and permissions.</Card.Description>
        </Card.Header>
        <Card.Body>You have 12 active members across 3 roles.</Card.Body>
        <Card.Footer>
          <Button variant="ghost" size="sm">
            Cancel
          </Button>
          <Button variant="solid" size="sm">
            Save
          </Button>
        </Card.Footer>
      </Card>
    </div>
  );
}
export const CardStructuredCode = `<Card>
  <Card.Header>
    <Card.Title>Team Settings</Card.Title>
    <Card.Description>Manage your team members and permissions.</Card.Description>
  </Card.Header>
  <Card.Body>
    <p>You have 12 active members across 3 roles.</p>
  </Card.Body>
  <Card.Footer>
    <Button variant="ghost" size="sm">Cancel</Button>
    <Button variant="solid" size="sm">Save</Button>
  </Card.Footer>
</Card>`;

export function CardWithAction() {
  return (
    <div style={{ maxWidth: 400 }}>
      <Card>
        <Card.Header>
          <Card.Title as="h2">Billing</Card.Title>
          <Card.Description>Your plan renews on 1 December.</Card.Description>
          <Card.Action>
            <Button variant="outline" size="sm">
              Manage
            </Button>
          </Card.Action>
        </Card.Header>
        <Card.Body>Pro plan, 5 seats.</Card.Body>
      </Card>
    </div>
  );
}
export const CardWithActionCode = `<Card>
  <Card.Header>
    <Card.Title as="h2">Billing</Card.Title>
    <Card.Description>Your plan renews on 1 December.</Card.Description>
    <Card.Action>
      <Button variant="outline" size="sm">Manage</Button>
    </Card.Action>
  </Card.Header>
  <Card.Body>Pro plan, 5 seats.</Card.Body>
</Card>`;

export function CardNoDividers() {
  return (
    <div style={{ maxWidth: 400 }}>
      <Card>
        <Card.Header divider={false}>
          <Card.Title>Invite a teammate</Card.Title>
          <Card.Description>They get access to every project.</Card.Description>
        </Card.Header>
        <Card.Body>Send the invite to a work address.</Card.Body>
        <Card.Footer divider={false}>
          <Button variant="solid" size="sm">
            Send invite
          </Button>
        </Card.Footer>
      </Card>
    </div>
  );
}
export const CardNoDividersCode = `<Card>
  <Card.Header divider={false}>
    <Card.Title>Invite a teammate</Card.Title>
    <Card.Description>They get access to every project.</Card.Description>
  </Card.Header>
  <Card.Body>Send the invite to a work address.</Card.Body>
  <Card.Footer divider={false}>
    <Button variant="solid" size="sm">Send invite</Button>
  </Card.Footer>
</Card>`;
