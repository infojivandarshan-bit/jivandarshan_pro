import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

export default function Shipping() {
  const { t } = useLanguage();

  const sections = [
    { key: "general_information", paragraphs: [1, 2] },
    { key: "shipping_locations", list: 2 },
    { key: "order_processing", list: 3 },
    { key: "delivery_time", list: 2, note: true },
    { key: "shipping_charges", list: 2 },
    { key: "order_tracking", list: 2 },
    { key: "incorrect_address", list: 2 },
    { key: "damaged_shipments", list: 3 },
    { key: "multiple_items", list: 2 },
    { key: "failed_delivery", list: 2 },
    { key: "force_majeure", single: true },
    { key: "changes_policy", single: true },
    { key: "contact", multiline: true }
  ];

  return (
    <div className="px-6 py-6 md:py-12 max-w-7xl mx-auto space-y-12">
      
<Helmet>
  <title>Shipping Policy - Jivan Darshan NDS | Orders & Delivery Information</title>
  <meta
    name="description"
    content="Read Jivan Darshan’s shipping policy for NDS products, books and wellness items. Learn about order processing, delivery timelines, shipping charges and international shipping for New Diet System related products."
    data-rh="true"
  />
  <link rel="canonical" href={window.location.origin + "/shipping"} />
</Helmet>
      <h1 className="text-4xl mb-4 font-bold text-green-900 text-center">
        {t("shipping.title")}
      </h1>
      <p className="text-center text-gray-600 text-lg">
        {t("shipping.subtitle")}
      </p>

      {sections.map((section, idx) => (
        <div key={idx} className="space-y-4">
          <h2 className="text-2xl font-semibold text-green-900 border-b pb-2">
            {t(`shipping.${section.key}`)}
          </h2>

          {section.paragraphs?.map(n => (
            <p key={n}>{t(`shipping.${section.key}_content_${n}`)}</p>
          ))}

          {section.list && (
            <ul className="list-disc pl-6">
              {Array.from({ length: section.list }).map((_, i) => (
                <li key={i}>
                  {t(`shipping.${section.key}_list_${i + 1}`)}
                </li>
              ))}
            </ul>
          )}

          {section.note && (
            <p className="italic text-sm text-gray-600">
              {t("shipping.delivery_time_note")}
            </p>
          )}

          {section.single && (
            <p>{t(`shipping.${section.key}_content`)}</p>
          )}

          {section.multiline && (
            <p className="whitespace-pre-line">
              {t("shipping.contact_content")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
