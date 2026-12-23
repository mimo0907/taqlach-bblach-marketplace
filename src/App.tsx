import { useRoute } from '@/lib/router';
import { LanguageProvider } from '@/lib/i18n';
import { Header, Footer } from '@/components/Layout';
import { HomePage } from '@/pages/HomePage';
import { ListingsPage } from '@/pages/ListingsPage';
import { ListingDetailPage } from '@/pages/ListingDetailPage';
import { PostAdPage } from '@/pages/PostAdPage';
import { AdminPage } from '@/pages/AdminPage';

function App() {
  const { path } = useRoute();

  let page;
  if (path === '/') page = <HomePage />;
  else if (path === '/listings') page = <ListingsPage />;
  else if (path.startsWith('/listing/')) {
    const id = path.split('/')[2];
    page = id ? <ListingDetailPage listingId={id} /> : <ListingsPage />;
  } else if (path === '/post') page = <PostAdPage />;
  else if (path === '/admin') page = <AdminPage />;
  else page = <HomePage />;

  return (
    <LanguageProvider>
    <div className="min-h-screen flex flex-col bg-stone-50 text-stone-900">
      <Header />
      <main className="flex-1">{page}</main>
      <Footer />
    </div>
    </LanguageProvider>
  );
}

export default App;
