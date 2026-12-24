function Footer() {
    return (
        <footer className="mt-auto border-t border-border/60 px-6 py-8">
            <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 sm:flex-row">
                <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-sm font-extrabold text-primary-foreground">P</span>
                    <span className="font-extrabold">Prep<span className="text-primary">Yatra</span></span>
                </div>
                <p className="text-sm text-muted-foreground">
                    © {new Date().getFullYear()} PrepYatra · Built with ❤️ by <span className="font-semibold text-primary">Aryan Kumar</span>
                </p>
            </div>
        </footer>
    )
}

export default Footer;
