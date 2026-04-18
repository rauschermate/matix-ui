import { Pagination } from '@matix/components/pagination';

export function PaginationDefault() {
  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#" />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#">1</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#" active>2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#">3</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#">10</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}
export const PaginationDefaultCode = `import { Pagination } from '@matix/components/pagination';

<Pagination>
  <Pagination.List>
    <Pagination.Item><Pagination.Previous href="?page=1" /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=1">1</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=2" active>2</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=3">3</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Ellipsis /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=10">10</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Next href="?page=3" /></Pagination.Item>
  </Pagination.List>
</Pagination>`;

export function PaginationDisabled() {
  return (
    <Pagination>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous disabled />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#" active>1</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#">2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination>
  );
}
export const PaginationDisabledCode = `<Pagination>
  <Pagination.List>
    <Pagination.Item><Pagination.Previous disabled /></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=1" active>1</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Link href="?page=2">2</Pagination.Link></Pagination.Item>
    <Pagination.Item><Pagination.Next href="?page=2" /></Pagination.Item>
  </Pagination.List>
</Pagination>`;
