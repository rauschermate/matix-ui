import { renderToString } from 'react-dom/server';
import { describe, test } from 'vitest';
import { Card } from './card';

describe('Card SSR benchmark', () => {
  test('benchmarks', async ({ bench }) => {
    await bench.compare(
      bench('renders simple Card', () => {
        renderToString(<Card>Content</Card>);
      }),
      bench('renders full Card with all sections', () => {
        renderToString(
          <Card>
            <Card.Header>
              <Card.Title>Card Title</Card.Title>
              <Card.Description>Card description text.</Card.Description>
            </Card.Header>
            <Card.Body>Card body content.</Card.Body>
            <Card.Footer>Footer actions</Card.Footer>
          </Card>,
        );
      }),
      bench('renders 10 Cards', () => {
        renderToString(
          <>
            {Array.from({ length: 10 }, (_, i) => (
              <Card key={i}>
                <Card.Header>
                  <Card.Title>Card {i + 1}</Card.Title>
                </Card.Header>
                <Card.Body>Content {i + 1}</Card.Body>
              </Card>
            ))}
          </>,
        );
      }),
    );
  });
});
