
import Logo from "../../../components/common/Logo";

import Spinner from "../../../components/ui/Spinner";

export default function AuthLoadingScreen() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">

      <Logo size="lg" />

      <div
        role="status"
        className="mt-10 flex flex-col items-center gap-4"
      >

        <Spinner
          size={30}
          className="text-primary-700"
        />

        <p className="text-sm text-muted">
          Getting everything ready...
        </p>

      </div>

      <p className="absolute bottom-8 text-xs text-muted">
        Less waiting. More living.
      </p>

    </main>
  );
}
    