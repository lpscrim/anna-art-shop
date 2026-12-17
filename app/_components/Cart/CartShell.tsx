import { CartProvider } from './CartContext';
import { CartDrawer } from './CartDrawer';
import { getShippingRates, getShippingRegion, getCollectionEnabled } from '@/app/_lib/shippingSettings';

export async function CartShell({ children }: { children: React.ReactNode }) {
  const [rates, collectionEnabled, shippingRegion] = await Promise.all([
    getShippingRates(),
    getCollectionEnabled(),
    getShippingRegion(),
  ]);
  return (
    <CartProvider shippingRate={rates.artworkRate} printShippingRate={rates.printRate}>
      {children}
      <CartDrawer collectionEnabled={collectionEnabled} shippingRegion={shippingRegion} />
    </CartProvider>
  );
}
