import { homeData } from '@/components/home/data';
import { HomeView } from '@/components/home/home';
import { loc, type LP } from '@/lib/api';

export default async function Home({ params }: LP) {
  return <HomeView {...await homeData(await loc((await params).locale))} />;
}
