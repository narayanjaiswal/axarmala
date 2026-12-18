import ProductDetail, { type Props } from '@/components/product-detail';
export { generateMetadata } from '@/components/product-detail';

export default function Page(props:Props) {
  return <ProductDetail {...props} section="bundled-books" />;
}
