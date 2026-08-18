import React from "react";
import { useLanguage } from "../../context/LanguageContext"; // adjust path if different
import { Helmet } from "react-helmet-async";

export default function Terms() {
  const { t } = useLanguage();

  const sections = [
    { key: "overview", contentPrefix: "overview_content", paragraphs: [1, 2, 3, 4, 5] },
    { key: "eligibility_and_website_use", contentPrefix: "eligibility_content", paragraphs: [1, 2, 3] },
    { key: "general_conditions", contentPrefix: "general_content", paragraphs: [1, 2, 3] },
    { key: "health_wellness_educational_disclaimer", contentPrefix: "disclaimer_content", paragraphs: [1, 2, 3, 4] },
    { key: "accuracy_of_information", contentPrefix: "accuracy_content", paragraphs: [1, 2] },
    { key: "programs_courses_services", contentPrefix: "programs_content", paragraphs: [1, 2, 3, 4] },
    { key: "fees_payments_refunds", contentPrefix: "fees_content", paragraphs: [1, 2, 3] },
    { key: "optional_tools_third_party", contentPrefix: "tools_content", paragraphs: [1, 2] },
    { key: "third_party_links", contentPrefix: "links_content", paragraphs: [1, 2] },
    { key: "user_feedback_submissions", contentPrefix: "feedback_content", paragraphs: [1, 2] },
    { key: "personal_information" },
    { key: "errors_omissions" },
    { key: "prohibited_uses", type: "list" },
    { key: "disclaimer_warranties_liability", contentPrefix: "liability_content", paragraphs: [1, 2] },
    { key: "indemnification" },
    { key: "severability" },
    { key: "termination" },
    { key: "entire_agreement" },
    { key: "governing_law" },
    { key: "changes_to_terms" },
    { key: "contact_information" },
    { key: "communication_consent" },
  ];

  return (
    <div className="px-6 py-6 md:py-12 max-w-7xl mx-auto space-y-12">
      <Helmet>
  <title>Terms & Conditions - Jivan Darshan | New Diet System (NDS) Natural Health Services</title>
  <meta 
    name="description" 
    content="Read the terms and conditions for using Jivan Darshan services related to the New Diet System (NDS), holistic healing center programs, detox retreats in India, wellness workshops and natural diet solutions." 
  />
  <link rel="canonical" href={window.location.origin + "/terms"} />
</Helmet>

      <h1 className="text-4xl mb-4 font-bold text-green-900 text-center mb-10">
        {t("terms.title")}
      </h1>
       <p className="text-center text-gray-600 text-lg">
        {t("shipping.subtitle")}
      </p>

      {sections.map((section, idx) => (
        <div key={idx} className="space-y-4">
          <h2 className="text-2xl md:text-3xl font-semibold text-green-900 border-b pb-2">
            {t(`terms.${section.key}`)}
          </h2>

          <div className="text-gray-700 leading-relaxed  space-y-4">
            {/* Paragraphs with numbers */}
            {section.paragraphs?.map((num) => (
              <p key={num}>
                {/* {t(`terms.${section.key}_content_${num}`)} */}
                {t(`terms.${section.contentPrefix}_${num}`)}
              </p>
            ))}

            {/* Single line sections */}
            {section.key === "personal_information" && <p>{t("terms.personal_content")}</p>}
            {section.key === "errors_omissions" && <p>{t("terms.errors_content")}</p>}
            {section.key === "indemnification" && <p>{t("terms.indemnification_content")}</p>}
            {section.key === "severability" && <p>{t("terms.severability_content")}</p>}
            {section.key === "termination" && <p>{t("terms.termination_content")}</p>}
            {section.key === "entire_agreement" && <p>{t("terms.entire_content")}</p>}
            {section.key === "governing_law" && <p>{t("terms.governing_content")}</p>}
            {section.key === "changes_to_terms" && <p>{t("terms.changes_content")}</p>}
            {section.key === "contact_information" && (
              <p className="whitespace-pre-line">{t("terms.contact_content")}</p>
            )}
            {section.key === "communication_consent" && <p>{t("terms.communication_content")}</p>}

            {/* Special prohibited uses list */}
            {section.type === "list" && (
              <>
                <p>{t("terms.prohibited_content_1")}</p>
                <ul className="list-disc pl-6 mt-2 space-y-1">
                  <li>{t("terms.prohibited_list_1")}</li>
                  <li>{t("terms.prohibited_list_2")}</li>
                  <li>{t("terms.prohibited_list_3")}</li>
                  <li>{t("terms.prohibited_list_4")}</li>
                  <li>{t("terms.prohibited_list_5")}</li>
                </ul>
                <p className="mt-3">{t("terms.prohibited_content_2")}</p>
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}