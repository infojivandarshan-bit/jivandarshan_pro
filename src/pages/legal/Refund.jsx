import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

export default function Refund() {
  const { t } = useLanguage();

  const sections = [
    { key: "general_policy", paragraphs: [1, 2] },
    { key: "books_products", type: "books" },
    { key: "refunds_products", type: "list", count: 4 },
    { key: "programs", type: "list", count: 2 },
    { key: "consultations", type: "list", count: 3 },
    { key: "digital_content", single: true },
    { key: "cancellation_by_us", type: "cancel" },
    { key: "shipping_issues", type: "list", count: 2 },
    { key: "payment_charges", single: true },
    { key: "no_guarantee", single: true },
    { key: "changes_policy", single: true },
    { key: "contact", multiline: true }
  ];

  return (
    <div className="px-6 py-6 md:py-12 max-w-7xl mx-auto space-y-12">
    <Helmet>
  <title>Refund Policy - Jivan Darshan NDS | Natural Health Products</title>
  <meta
    name="description"
    content="Understand Jivan Darshan refund and return policy for NDS wellness products, detox kits, books and natural health items. We ensure transparent order cancellation, replacement and refund support for our customers."
    data-rh="true"
  />
  <link rel="canonical" href={window.location.origin + "/refund"} />
</Helmet>
      <h1 className="text-4xl mb-4 font-bold text-green-900 text-center">
        {t("refund.title")}
      </h1>
      <p className="text-center text-lg text-gray-600">
        {t("refund.subtitle")}
      </p>

      {sections.map((section, idx) => (
        <div key={idx} className="space-y-4">
          <h2 className="text-2xl font-semibold text-green-900 border-b pb-2">
            {t(`refund.${section.key}`)}
          </h2>

          {section.paragraphs?.map(n => (
            <p key={n}>{t(`refund.${section.key}_content_${n}`)}</p>
          ))}

          {section.single && <p>{t(`refund.${section.key}_content`)}</p>}

          {section.type === "list" && (
            <ul className="list-disc pl-6">
              {Array.from({ length: section.count }).map((_, i) => (
                <li key={i}>{t(`refund.${section.key}_list_${i + 1}`)}</li>
              ))}
            </ul>
          )}

          {section.type === "books" && (
            <>
              <p className="font-bold " >{t("refund.books_products_content_1")}</p>
              <ul className="list-disc pl-6 ">
                {[1,2,3].map(i => <li key={i}>{t(`refund.books_products_list_${i}`)}</li>)}
              </ul>

              <p className="font-bold " >{t("refund.books_products_content_2")}</p>
              <ul className="list-disc pl-6">
                {[4,5,6,7].map(i => <li key={i}>{t(`refund.books_products_list_${i}`)}</li>)}
              </ul>

              <p className="font-bold " >{t("refund.books_products_content_3")}</p>
              <ul className="list-disc pl-6">
                {[8,9].map(i => <li key={i}>{t(`refund.books_products_list_${i}`)}</li>)}
              </ul>
            </>
          )}

          {section.type === "cancel" && (
            <>
            <p>{t("refund.cancellation_by_us_intro")}</p>
              <ul className="list-disc pl-6">
                {[1,2,3].map(i => (
                  <li key={i}>{t(`refund.cancellation_by_us_list_${i}`)}</li>
                ))}
              </ul>
              <p>{t("refund.cancellation_by_us_content")}</p>
            </>
          )}

          {section.multiline && (
            <p className="whitespace-pre-line">
              {t("refund.contact_content")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
