// App.tsx
import Header from "./components/PageStructure/Header.tsx";
import Footer from "./components/PageStructure/Footer.tsx";
import { ErrorBoundary, type FallbackProps } from "react-error-boundary";
import { HelmetProvider } from "react-helmet-async";
import { ModalProvider } from "./components/ModalViews/ModalProvider.tsx";
import AppRouter from "./components/PageStructure/AppRouter.tsx";
import { Suspense } from "react";

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div role="alert" className="p-4 bg-red-100 text-red-800">
      <p>Something went wrong:</p>
      <pre className="text-sm">{String(error)}</pre>
      <button
        onClick={resetErrorBoundary}
        className="mt-2 p-2 bg-red-200 rounded"
      >
        Try again
      </button>
    </div>
  );
}

// App.tsx

export default function App() {
  return (
    <>
      <ModalProvider />
      <Header />
      <HelmetProvider>
        <ErrorBoundary FallbackComponent={ErrorFallback}>
          <Suspense fallback={<div>Loading...</div>}>
            <AppRouter />
          </Suspense>
          <Footer />
        </ErrorBoundary>
      </HelmetProvider>
    </>
  );
}
