import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="page done wide-done">
      <h1>This page is not here</h1>
      <p>The piece may have found its home.</p>
      <Link className="btn" href="/jewellery">See the jewellery</Link>
    </div>
  );
}
