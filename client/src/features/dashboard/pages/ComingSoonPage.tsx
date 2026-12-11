import { Link } from "react-router-dom";

import { ArrowLeft, Construction } from "lucide-react";

import type { LucideIcon } from "lucide-react";

import PageHeader from "../components/PageHeader";

interface ComingSoonPageProps {
  title: string;
  description: string;
  icon?: LucideIcon;
  message?: string;
}

const ComingSoonPage = ({
  title,
  description,
  icon: Icon = Construction,
  message,
}: ComingSoonPageProps) => {
  return (
    <div className="space-y-7">
      <PageHeader title={title} description={description} />

      <section className="flex min-h-[440px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-700">
          <Icon size={36} strokeWidth={1.6} />
        </div>

        <span className="mt-6 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-medium text-gray-600">
          Coming soon
        </span>

        <h2 className="mt-4 text-2xl font-bold tracking-tight text-gray-900">
          {title} is on the way
        </h2>

        <p className="mt-3 max-w-md text-sm leading-relaxed text-gray-500">
          {message ||
            "We're building this feature to help you manage your business more efficiently. It will be available in an upcoming update."}
        </p>

        <Link
          to="/dashboard"
          className="mt-7 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          <ArrowLeft size={17} />
          Back to overview
        </Link>
      </section>
    </div>
  );
};

export default ComingSoonPage;
