import React from "react";
import { useLanguage } from "../../context/LanguageContext";
import { Helmet } from "react-helmet-async";

export default function Privacy() {
  const { t } = useLanguage();

  const sections = [
    { key: "introduction", paragraphs: [1, 2] },
    { key: "information_we_collect", type: "info" },
    { key: "use_of_information", type: "list" },
    { key: "health_information", paragraphs: [1, 2] },
    { key: "sharing_information", type: "sharing" },
   { key: "cookies", type: "cookies" },
    { key: "data_security", paragraphs: [1, 2] },
    { key: "data_retention", single: true },
    { key: "user_rights", type: "rights" },
    { key: "third_party_links", single: true },
    { key: "children_privacy", single: true },
    { key: "changes_policy", single: true },
    { key: "consent", single: true },
    { key: "contact", multiline: true }
  ];

  return (
    <div className="px-6 py-6 md:py-12 max-w-7xl mx-auto space-y-12">
      <Helmet>
  <title>Privacy Policy - Jivan Darshan | New Diet System (NDS) Holistic Wellness</title>
  <meta 
    name="description" 
    content="Understand how Jivan Darshan protects your personal information while providing New Diet System (NDS) services including detox diet plans, holistic wellness programs, natural healing guidance and diet and nutrition counseling." 
  />
  <link rel="canonical" href={window.location.origin + "/privacy"} />
</Helmet>

      <h1 className="text-4xl mb-4 font-bold text-green-900 text-center">
        {t("privacy.title")}
      </h1>
      <p className="text-center text-lg font-medium text-gray-600">
        {t("privacy.subtitle")}
      </p>

      {sections.map((section, idx) => (
        <div key={idx} className="space-y-4">
          <h2 className="text-2xl font-semibold text-green-900 border-b pb-2">
            {t(`privacy.${section.key}`)}
          </h2>

          {/* Paragraph sections */}
          {section.paragraphs?.map((num) => (
            <p key={num}>{t(`privacy.${section.key}_content_${num}`)}</p>
          ))}

          {/* Single content */}
          {section.single && <p>{t(`privacy.${section.key}_content`)}</p>}

          {/* Information collect block */}
          {section.type === "info" && (
            <>
              <p>{t("privacy.information_content_1")}</p>
              <p className="font-semibold">{t("privacy.information_content_2")}</p>
              <ul className="list-disc pl-6">
                {[1,2,3,4,5,6].map(i => (
                  <li key={i}>{t(`privacy.information_list_${i}`)}</li>
                ))}
              </ul>
              <p>{t("privacy.information_content_3")}</p>
              <p>{t("privacy.information_content_4")}</p>
            </>
          )}

          {/* List sections */}
          {section.type === "list" && (
            <>
              <p>{t("privacy.use_content_1")}</p>
              <ul className="list-disc pl-6">
                {[1,2,3,4,5,6].map(i => (
                  <li key={i}>{t(`privacy.use_list_${i}`)}</li>
                ))}
              </ul>
            </>
          )}

          {/* Sharing section */}
          {section.type === "sharing" && (
            <>
              <p>{t("privacy.sharing_information_content_1")}</p>
              <p>{t("privacy.sharing_information_content_2")}</p>
              <ul className="list-disc pl-6">
                {[1,2,3].map(i => (
                  <li key={i}>{t(`privacy.sharing_list_${i}`)}</li>
                ))}
              </ul>
              <p>{t("privacy.sharing_information_content_3")}</p>
            </>
          )}

          {/* Cookies section */}
{section.type === "cookies" && (
  <>
    <p>{t("privacy.cookies_content_1")}</p>
    <ul className="list-disc pl-6 space-y-1">
      {[1, 2, 3].map((i) => (
        <li key={i}>{t(`privacy.cookies_list_${i}`)}</li>
      ))}
    </ul>
    <p>{t("privacy.cookies_content_2")}</p>
  </>
)}

          {/* Rights */}
          {/* Rights */}
{section.type === "rights" && (
  <>
    <p>{t("privacy.user_rights_content_1")}</p>
    <ul className="list-disc pl-6 mt-2 space-y-1">
      {[1, 2, 3, 4].map((i) => (
        <li key={i}>{t(`privacy.user_rights_list_${i}`)}</li>
      ))}
    </ul>
    <p className="mt-4">{t("privacy.user_rights_content_2")}</p>
  </>
)}

          {/* Multiline */}
          {section.multiline && (
            <p className="whitespace-pre-line">
              {t("privacy.contact_content")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
