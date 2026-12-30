import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const ip = document.querySelector("#ip").textContent.trim();
const copyResult = document.querySelector("#copy-result");
const copyIp = async () => {
  try {
    await navigator.clipboard.writeText(ip);
    copyResult.textContent = "تم نسخ العنوان بنجاح";
  } catch {
    copyResult.textContent = `عنوان السيرفر: ${ip}`;
  }
};

document.querySelector("#copy-ip").addEventListener("click", copyIp);
document.querySelector("#copy-ip-bottom").addEventListener("click", (event) => {
  event.preventDefault();
  copyIp();
});

const form = document.querySelector("#application-form");
const message = document.querySelector("#application-message");
const submit = document.querySelector("#submit-application");
const configured = window.SUPABASE_URL && window.SUPABASE_ANON_KEY;

if (configured) {
  const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  message.textContent = "املأ الحقول لإرسال طلبك. بياناتك لا تظهر إلا للأدمن.";
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    submit.disabled = true;
    message.textContent = "جارٍ إرسال الطلب...";
    const data = Object.fromEntries(new FormData(form));
    data.age = Number(data.age);
    const { error } = await supabase.from("staff_applications").insert(data);
    submit.disabled = false;
    if (error) {
      message.textContent = "تعذّر إرسال الطلب الآن. جرّب مجددًا أو قدّم عبر Discord.";
      console.error("Application submission failed", error);
      return;
    }
    form.reset();
    message.textContent = "وصل طلبك بنجاح. شكرًا لتقديمك!";
  });
} else {
  submit.disabled = true;
  message.textContent = "التقديم عبر الموقع غير مفعّل بعد. استخدم زر Discord أدناه.";
}
