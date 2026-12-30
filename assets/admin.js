import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const loginForm = document.querySelector("#login-form");
const message = document.querySelector("#admin-message");
const applicationsPanel = document.querySelector("#applications-panel");
const applicationsList = document.querySelector("#applications-list");
const logoutButton = document.querySelector("#logout");
const refreshButton = document.querySelector("#refresh");

if (!window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
  loginForm.querySelectorAll("input,button[type=submit]").forEach((item) => item.disabled = true);
} else {
  const supabase = createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

  const showError = (text, error) => {
    message.textContent = text;
    if (error) console.error(error);
  };

  const loadApplications = async () => {
    const { data, error } = await supabase
      .from("staff_applications")
      .select("id,created_at,player_name,age,minecraft_name,discord_name,experience,status")
      .order("created_at", { ascending: false });
    if (error) {
      showError("تعذّر تحميل الطلبات. تأكد من صلاحيات الأدمن وإعداد SQL.", error);
      return;
    }
    applicationsList.replaceChildren();
    if (!data.length) {
      applicationsList.textContent = "لا توجد طلبات حتى الآن.";
      return;
    }
    for (const application of data) {
      const row = document.createElement("article");
      row.className = "application-row";
      const title = document.createElement("h3");
      title.textContent = `${application.player_name} — ${application.minecraft_name}`;
      const detail = document.createElement("p");
      detail.textContent = `العمر: ${application.age} | Discord: ${application.discord_name}`;
      const experience = document.createElement("p");
      experience.textContent = application.experience;
      const date = document.createElement("p");
      date.textContent = new Date(application.created_at).toLocaleString("ar");
      const status = document.createElement("select");
      status.setAttribute("aria-label", `حالة طلب ${application.player_name}`);
      for (const [value, label] of [["new", "جديد"], ["reviewing", "قيد المراجعة"], ["accepted", "مقبول"], ["rejected", "مرفوض"]]) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        status.append(option);
      }
      status.value = application.status;
      status.addEventListener("change", async () => {
        const { error: updateError } = await supabase.from("staff_applications").update({ status: status.value }).eq("id", application.id);
        if (updateError) showError("تعذّر تحديث حالة الطلب.", updateError);
      });
      row.append(title, detail, experience, date, status);
      applicationsList.append(row);
    }
  };

  const verifyAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      applicationsPanel.classList.add("hidden");
      logoutButton.classList.add("hidden");
      return;
    }
    const { data, error } = await supabase.from("admin_users").select("user_id").eq("user_id", user.id).maybeSingle();
    if (error || !data) {
      await supabase.auth.signOut();
      applicationsPanel.classList.add("hidden");
      logoutButton.classList.add("hidden");
      showError("هذا الحساب غير مخوّل كأدمن.", error);
      return;
    }
    loginForm.querySelectorAll("input,button[type=submit]").forEach((item) => item.classList.add("hidden"));
    logoutButton.classList.remove("hidden");
    applicationsPanel.classList.remove("hidden");
    message.textContent = "تم تسجيل الدخول.";
    await loadApplications();
  };

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const values = new FormData(loginForm);
    const { error } = await supabase.auth.signInWithPassword({
      email: values.get("email"),
      password: values.get("password")
    });
    if (error) {
      showError("تعذّر تسجيل الدخول. تحقق من البريد وكلمة المرور.", error);
      return;
    }
    await verifyAdmin();
  });
  logoutButton.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();
    if (error) showError("تعذّر تسجيل الخروج.", error);
    else window.location.reload();
  });
  refreshButton.addEventListener("click", loadApplications);
  void verifyAdmin();
}
