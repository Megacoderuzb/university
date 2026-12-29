import { homeData } from '@/components/home/data';
import { HomeKoshin } from '@/components/home/koshin';
import { HomeOvoz } from '@/components/home/ovoz';
import { HomeSaroy } from '@/components/home/saroy';
import { loc, type LP } from '@/lib/api';
import { look } from '@/lib/look';

const HOME = { koshin: HomeKoshin, saroy: HomeSaroy, ovoz: HomeOvoz };

export default async function Home({ params }: LP) {
  const l = await loc((await params).locale), View = HOME[look()];
  return <View {...await homeData(l)} />;
}
