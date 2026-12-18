import { Check } from 'lucide-react';
import {
  SCOPE_ADDONS,
  SERVICE_PACKAGES,
  formatMoney,
  type CurrencyCode,
} from '../data/portfolioData';
import { WhatsAppIcon } from './WhatsAppIcon';

interface PackagesSectionProps {
  whatsappUrl: string;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  selectedPackageId: string;
  selectedAddonIds: string[];
  onSelectPackage: (packageId: string) => void;
  onToggleAddon: (addonId: string) => void;
  onWhatsAppClick: (source: string) => void;
}

export function PackagesSection({
  whatsappUrl,
  currency,
  onCurrencyChange,
  selectedPackageId,
  selectedAddonIds,
  onSelectPackage,
  onToggleAddon,
  onWhatsAppClick,
}: PackagesSectionProps) {
  const activePackage =
    SERVICE_PACKAGES.find((pkg) => pkg.id === selectedPackageId) ??
    SERVICE_PACKAGES[1];

  const basePrice =
    currency === 'CAD' ? activePackage.priceCad : activePackage.priceUsd;

  const addonsTotal = selectedAddonIds.reduce((sum, id) => {
    const addon = SCOPE_ADDONS.find((item) => item.id === id);
    if (!addon) return sum;
    return sum + (currency === 'CAD' ? addon.priceCad : addon.priceUsd);
  }, 0);

  const estimatedTotal = basePrice + addonsTotal;

  const netDaysAdded = selectedAddonIds.reduce((sum, id) => {
    const addon = SCOPE_ADDONS.find((item) => item.id === id);
    return sum + (addon ? addon.daysAdded : 0);
  }, 0);

  const baseDays =
    activePackage.id === 'starter-launch'
      ? 12
      : activePackage.id === 'growth-business'
        ? 18
        : 32;

  const estimatedDays = Math.max(8, baseDays + netDaysAdded);

  return (
    <section
      id="packages"
      className="bg-[#F4F7FC] py-20 text-[#050B18] lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        {/* Header + Currency Switcher */}
        <div className="flex flex-col justify-between gap-8 border-b border-[#050B18]/12 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#1259C3]">
              Website Packages &amp; Transparent Pricing
            </p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-[#050B18] sm:text-4xl lg:text-5xl">
              Clear, fixed-price builds with zero hourly surprises.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">
              Compare packages in US or Canadian dollars, customize any optional
              add-ons, and message directly on WhatsApp to start your project.
            </p>
          </div>

          <div
            role="group"
            aria-label="Select pricing currency"
            className="inline-flex shrink-0 self-start rounded-xl border border-[#050B18]/12 bg-[#E6EDF8] p-1 lg:self-end"
          >
            {(['USD', 'CAD'] as CurrencyCode[]).map((code) => {
              const isActive = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => onCurrencyChange(code)}
                  className={`min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-xs font-semibold transition-colors duration-150 ${
                    isActive
                      ? 'bg-[#050B18] text-white'
                      : 'text-[#334155] hover:text-[#050B18]'
                  }`}
                >
                  {code === 'USD' ? 'USD ($)' : 'CAD (C$)'}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Tier Website Packages */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-7">
          {SERVICE_PACKAGES.map((pkg) => {
            const isSelected = pkg.id === selectedPackageId;
            const price = currency === 'CAD' ? pkg.priceCad : pkg.priceUsd;

            return (
              <div
                key={pkg.id}
                className={`flex h-full flex-col justify-between rounded-2xl border p-7 transition-colors duration-200 sm:p-8 ${
                  isSelected
                    ? 'border-[#050B18] bg-[#050B18] text-[#F4F7FC]'
                    : 'border-[#050B18]/12 bg-white text-[#050B18] hover:border-[#1E78FF]/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-4 text-xs">
                    <span
                      className={`tabular-nums font-medium ${
                        isSelected ? 'text-[#A3B3CC]' : 'text-[#475569]'
                      }`}
                    >
                      {pkg.number} · {pkg.deliveryWeeks}
                    </span>
                    {pkg.recommended ? (
                      <span
                        className={`font-semibold ${
                          isSelected ? 'text-[#5BA3FF]' : 'text-[#1259C3]'
                        }`}
                      >
                        Most booked
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-semibold tracking-tight">
                    {pkg.name}
                  </h3>

                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isSelected ? 'text-[#A3B3CC]' : 'text-[#475569]'
                    }`}
                  >
                    {pkg.tagline}
                  </p>

                  <div
                    className={`mt-6 flex items-baseline gap-2 border-y py-5 ${
                      isSelected ? 'border-white/[0.12]' : 'border-[#050B18]/10'
                    }`}
                  >
                    <span className="font-display tabular-nums text-4xl font-semibold tracking-tight">
                      {formatMoney(price, currency)}
                    </span>
                    <span
                      className={`text-xs font-medium ${
                        isSelected ? 'text-[#A3B3CC]' : 'text-[#475569]'
                      }`}
                    >
                      {currency} · fixed scope
                    </span>
                  </div>

                  <p
                    className={`mt-5 text-xs font-medium ${
                      isSelected ? 'text-[#A3B3CC]' : 'text-[#475569]'
                    }`}
                  >
                    Best for:{' '}
                    <span className={isSelected ? 'text-[#F4F7FC]' : 'text-[#050B18]'}>
                      {pkg.idealFor}
                    </span>
                  </p>

                  <ul className="mt-5 space-y-3">
                    {pkg.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isSelected ? 'text-[#5BA3FF]' : 'text-[#1259C3]'
                          }`}
                          strokeWidth={2.2}
                        />
                        <span className={isSelected ? 'text-[#E2E8F0]' : 'text-[#1E293B]'}>
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className={`mt-8 inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-lg px-4 py-3 text-sm font-semibold transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#1E78FF] text-white hover:bg-[#3B8BFF]'
                      : 'bg-[#050B18] text-white hover:bg-[#11203B]'
                  }`}
                >
                  {isSelected ? 'Selected — Estimate Below' : pkg.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>

        {/* Interactive Scope Estimator with direct WhatsApp CTA */}
        <div className="mt-14 border-t border-[#050B18]/12 pt-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <h3 className="font-display text-2xl font-semibold tracking-tight text-[#050B18]">
                Add optional capabilities to your estimate
              </h3>
              <p className="mt-1.5 text-sm text-[#475569]">
                Toggle any add-ons you need to preview total cost and estimated launch
                window before chatting on WhatsApp.
              </p>

              <div className="mt-6 divide-y divide-[#050B18]/10 border-y border-[#050B18]/10">
                {SCOPE_ADDONS.map((addon) => {
                  const checked = selectedAddonIds.includes(addon.id);
                  const addonPrice =
                    currency === 'CAD' ? addon.priceCad : addon.priceUsd;

                  return (
                    <label
                      key={addon.id}
                      className="flex cursor-pointer items-center justify-between gap-4 py-4 transition-colors hover:bg-[#050B18]/[0.02]"
                    >
                      <div className="flex items-start gap-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleAddon(addon.id)}
                          className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-[#1259C3]"
                        />
                        <div>
                          <p className="text-sm font-semibold text-[#050B18]">
                            {addon.label}
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {addon.detail}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="tabular-nums text-sm font-semibold text-[#050B18]">
                          +{formatMoney(addonPrice, currency)}
                        </p>
                        <p className="tabular-nums text-[11px] text-[#475569]">
                          {addon.daysAdded < 0
                            ? `${addon.daysAdded} days faster`
                            : `+${addon.daysAdded} days`}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Clean summary card linking directly to WhatsApp */}
            <div className="rounded-2xl bg-[#050B18] p-7 text-[#F4F7FC] sm:p-8 lg:col-span-5">
              <p className="text-xs font-medium text-[#A3B3CC]">
                Estimated Project Summary
              </p>
              <h4 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                {activePackage.name}
              </h4>

              <div className="mt-6 space-y-2.5 border-y border-white/[0.1] py-5 text-sm">
                <div className="flex items-center justify-between text-[#A3B3CC]">
                  <span>Base package</span>
                  <span className="tabular-nums font-medium text-[#F4F7FC]">
                    {formatMoney(basePrice, currency)}
                  </span>
                </div>

                {selectedAddonIds.length > 0 ? (
                  selectedAddonIds.map((id) => {
                    const addon = SCOPE_ADDONS.find((item) => item.id === id);
                    if (!addon) return null;
                    const price =
                      currency === 'CAD' ? addon.priceCad : addon.priceUsd;
                    return (
                      <div
                        key={id}
                        className="flex items-center justify-between gap-4 text-[#A3B3CC]"
                      >
                        <span className="truncate">{addon.label}</span>
                        <span className="shrink-0 tabular-nums font-medium text-[#F4F7FC]">
                          +{formatMoney(price, currency)}
                        </span>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-xs text-[#7E92B2]">
                    No optional add-ons selected yet.
                  </p>
                )}
              </div>

              <div className="mt-6 flex items-baseline justify-between">
                <div>
                  <p className="text-xs text-[#A3B3CC]">Total investment</p>
                  <p className="font-display tabular-nums text-4xl font-semibold tracking-tight text-[#5BA3FF]">
                    {formatMoney(estimatedTotal, currency)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-[#A3B3CC]">Est. delivery</p>
                  <p className="tabular-nums text-base font-semibold text-[#F4F7FC]">
                    ~{estimatedDays} days
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[#A3B3CC]">
                No forms to fill out. Tap below to message Md Naym Hasan directly on
                WhatsApp and lock your launch slot.
              </p>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onWhatsAppClick(`package_${activePackage.id}`)}
                className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#25D366] px-5 py-3 text-sm font-semibold text-[#05180E] transition-colors duration-150 hover:bg-[#1EBE5A]"
              >
                <WhatsAppIcon className="h-5 w-5 shrink-0" />
                <span>Discuss on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
