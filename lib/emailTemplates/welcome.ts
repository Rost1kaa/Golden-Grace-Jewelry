import enMessages from "@/messages/en.json";
import kaMessages from "@/messages/ka.json";

import { escapeHtml, renderEmailButton, renderEmailShell, type EmailLocale } from "@/lib/emailTemplates/base";

type WelcomeCopy = {
  subject: string;
  title: string;
  intro: string;
  benefitOrders: string;
  benefitCheckout: string;
  benefitDrops: string;
  cta: string;
  footer: string;
};

type WelcomeMessagesShape = {
  auth?: {
    welcomeEmail?: Partial<WelcomeCopy>;
  };
};

function getWelcomeCopy(locale: EmailLocale): WelcomeCopy {
  const messages: WelcomeMessagesShape =
    locale === "ka" ? (kaMessages as WelcomeMessagesShape) : (enMessages as WelcomeMessagesShape);
  const fromI18n = messages.auth?.welcomeEmail;

  return {
    subject:
      fromI18n?.subject ??
      (locale === "ka" ? "გილოცავთ! თქვენ დარეგისტრირდით ✨" : "Welcome to Golden Grace ✨"),
    title:
      fromI18n?.title ??
      (locale === "ka" ? "მოგესალმები Golden Grace-ში" : "Welcome to Golden Grace"),
    intro:
      fromI18n?.intro ??
      (locale === "ka"
        ? "თქვენი ელფოსტა წარმატებით დადასტურდა."
        : "Your email has been verified successfully."),
    benefitOrders:
      fromI18n?.benefitOrders ??
      (locale === "ka" ? "შეკვეთების ტრექინგი ერთ სივრცეში" : "Track your orders in one place"),
    benefitCheckout:
      fromI18n?.benefitCheckout ??
      (locale === "ka"
        ? "უფრო სწრაფი checkout მომავალ შენაძენებზე"
        : "Faster checkout on future purchases"),
    benefitDrops:
      fromI18n?.benefitDrops ??
      (locale === "ka"
        ? "ექსკლუზიურ drops და სიახლეებზე ადრეული წვდომა"
        : "Early access to exclusive drops and new arrivals"),
    cta:
      fromI18n?.cta ??
      (locale === "ka" ? "ჩემი ანგარიშის ნახვა" : "Go to your account"),
    footer:
      fromI18n?.footer ??
      (locale === "ka" ? "მადლობა, რომ აირჩიე Golden Grace." : "Thank you for choosing Golden Grace."),
  };
}

export function getWelcomeEmailTemplate(locale: EmailLocale, accountUrl: string) {
  const copy = getWelcomeCopy(locale);

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#2b2b2b;">${escapeHtml(copy.intro)}</p>
    <ul style="margin:0 0 16px 0;padding:0 0 0 18px;color:#2b2b2b;line-height:1.7;font-size:14px;">
      <li>${escapeHtml(copy.benefitOrders)}</li>
      <li>${escapeHtml(copy.benefitCheckout)}</li>
      <li>${escapeHtml(copy.benefitDrops)}</li>
    </ul>
    <p style="margin:0 0 16px 0;">${renderEmailButton(copy.cta, accountUrl)}</p>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#666666;">${escapeHtml(copy.footer)}</p>
  `;

  return {
    subject: copy.subject,
    html: renderEmailShell({
      preheader: copy.subject,
      title: copy.title,
      bodyHtml,
    }),
  };
}
