import { RouterProvider } from 'react-router';
import { router } from './routes';
import { DirectoryProvider } from './context/DirectoryContext';
import { Toaster } from 'sonner';

export default function App() {
  return (
    <DirectoryProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors />
    </DirectoryProvider>
  );
}