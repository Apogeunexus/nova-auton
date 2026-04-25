import { redirect } from 'next/navigation';

export default function Auth2RootPage() {
  redirect('/auth-2/signin');
}
