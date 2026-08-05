import { AppNavigation } from "@/components/app-navigation";
import { TopBar } from "@/components/top-bar";

export default function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      <AppNavigation />
      <div className="lg:pl-72">
        <TopBar />
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-5 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>
    </div>
  );
}
