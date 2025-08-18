import ParentSidebar from './components/ParentSidebar';

export default function ParentHomeLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      <ParentSidebar />
      <main className="flex-1 pt-16 md:pt-5 p-4 md:p-8 transition-all">
        {children}
      </main>
    </div>
  );
}