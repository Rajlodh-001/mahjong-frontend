import { Link } from 'react-router-dom';
import { Button, Card } from '@/components';

export default function NotFoundScreen() {
  return (
    <Card className="max-w-md text-center">
      <p className="typo-mono text-[var(--color-primary)]">404</p>
      <h1 className="typo-h2 mt-1">Page not found</h1>
      <p className="typo-body mt-1">
        The page you requested does not exist or has been moved.
      </p>
      <div className="mt-4">
        <Link to="/">
          <Button size="sm">Back to Overview</Button>
        </Link>
      </div>
    </Card>
  );
}
