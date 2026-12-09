import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="container-editorial py-24 text-center space-y-5">
      <p className="eyebrow-label">404 // ROUTE NOT FOUND</p>
      <h1 className="font-display text-4xl font-bold text-ink">Page Does Not Exist</h1>
      <p className="text-sm text-muted max-w-md mx-auto">
        The requested route could not be found in this portfolio.
      </p>
      <Link to="/" className="arch-btn-primary">
        <ArrowLeft className="w-4 h-4" /> Return Home
      </Link>
    </div>
  );
}
