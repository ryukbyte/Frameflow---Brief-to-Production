const Unauthorized = () => {
    return (
        <main className="min-h-screen flex items-center justify-center bg-[#040506] px-5">
            <section className="text-center rounded-3xl border border-[#DCE6F2]/30 bg-[#1A222B]/70 p-10 shadow-[0_0_30px_rgba(108,229,255,0.08)]">
                <h1 className="text-3xl font-semibold text-[#DCE6F2]">
                    Access Denied
                </h1>

                <p className="mt-3 text-sm text-[#DCE6F2]/60">
                    You don't have permission to access this page.
                </p>
            </section>
        </main>
    );
};

export default Unauthorized;