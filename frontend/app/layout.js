import './globals.css';
import Navbar from '../components/Navbar';
import { ToastProvider } from '../context/ToastContext';
import { AuthProvider } from '../context/AuthContext';
export const metadata = { title: 'Krikbuzz Live' };
export default function Layout({ children }) {
  return <html lang="en"><body><ToastProvider><AuthProvider><Navbar />{children}</AuthProvider></ToastProvider></body></html>;
}
