import { permanentRedirect } from 'next/navigation';

export default function DistributorLoginRedirect() {
  permanentRedirect('/distributors');
}
