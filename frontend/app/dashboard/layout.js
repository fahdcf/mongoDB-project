import Sidebar from '../../components/Sidebar';

export default function AppLayout({ children }) {
    return (
        <>
            <Sidebar />
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </>
    );
}
