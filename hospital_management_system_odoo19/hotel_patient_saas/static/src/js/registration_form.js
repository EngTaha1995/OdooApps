/** @odoo-module ignore **/
/* Hotel & Patient Registration - website handlers (signed-in users only).
 * Records are created through the authenticated ORM endpoint, so access
 * rights and record rules of the signed-in portal user are enforced. */
(function () {
    "use strict";

    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    async function rpc(model, method, args, kwargs) {
        const response = await fetch("/web/dataset/call_kw/" + model + "/" + method, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({
                jsonrpc: "2.0",
                method: "call",
                params: { model: model, method: method, args: args, kwargs: kwargs || {} },
            }),
        });
        const data = await response.json();
        if (data.error) {
            const msg = (data.error.data && data.error.data.message) || data.error.message || "حدث خطأ، يرجى المحاولة مرة أخرى.";
            throw new Error(msg);
        }
        return data.result;
    }

    function collectValues(form) {
        const vals = {};
        const m2m = {};
        form.querySelectorAll("input[name], select[name], textarea[name]").forEach(function (el) {
            if (el.disabled) {
                return;
            }
            const name = el.name;
            const type = el.dataset.type;
            if (type === "m2m") {
                m2m[name] = m2m[name] || [];
                if (el.checked) {
                    m2m[name].push(parseInt(el.value, 10));
                }
                return;
            }
            const value = (el.value || "").trim();
            if (!value) {
                return;
            }
            vals[name] = type === "int" ? parseInt(value, 10) : value;
        });
        Object.keys(m2m).forEach(function (name) {
            vals[name] = [[6, 0, m2m[name]]];
        });
        return vals;
    }

    function readFileBase64(file) {
        return new Promise(function (resolve, reject) {
            const reader = new FileReader();
            reader.onload = function () {
                const result = reader.result || "";
                resolve(String(result).split(",")[1] || "");
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    function pad(n) {
        return (n < 10 ? "0" : "") + n;
    }

    function minutesToSlot(m) {
        return pad(Math.floor(m / 60)) + ":" + pad(m % 60);
    }

    // ------------------------------------------------------------------ registration form
    function initRegistrationForm() {
        const form = document.getElementById("o_hotel_registration_form");
        if (!form || form.dataset.hotelInit) {
            return;
        }
        form.dataset.hotelInit = "1";
        const errorBox = document.getElementById("o_hotel_registration_error");
        const button = form.querySelector("button[type=submit]");

        function showError(msg) {
            errorBox.textContent = msg;
            errorBox.classList.remove("d-none");
            errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        // --- patient dropdown: registered patient fills saved details, "new" reveals the name input
        const nameInput = document.getElementById("hr_patient_name");
        const patientSelect = document.getElementById("hr_patient_id");
        const fieldIds = {
            phone: "hr_phone", email: "hr_email", national: "hr_national_id", street: "hr_address",
            birth: "hr_birth_date", gender: "hr_gender", emcontact: "hr_em_contact", emphone: "hr_em_phone",
        };

        function selectedPatient() {
            if (!patientSelect || !/^\d+$/.test(patientSelect.value)) {
                return null;
            }
            return patientSelect.options[patientSelect.selectedIndex];
        }
        if (patientSelect) {
            patientSelect.addEventListener("change", function () {
                const isNew = patientSelect.value === "new";
                nameInput.style.display = isNew ? "" : "none";
                nameInput.required = isNew;
                if (!isNew) {
                    nameInput.value = "";
                }
                const opt = selectedPatient();
                if (opt) {
                    Object.keys(fieldIds).forEach(function (key) {
                        const el = document.getElementById(fieldIds[key]);
                        if (el && opt.dataset[key]) {
                            el.value = opt.dataset[key];
                        }
                    });
                }
            });
        }

        // --- time slots: doctor working hours minus already booked slots
        const dateInput = document.getElementById("hr_appt_date");
        const slotSelect = document.getElementById("hr_slot");
        const slotWrap = document.getElementById("hr_slot_wrap");
        const slotHint = document.getElementById("hr_slot_hint");
        const doctorSelect = document.getElementById("hr_doctor");
        let slotRequest = 0;

        function resetSlots(message, hint) {
            slotSelect.innerHTML = "";
            const opt = document.createElement("option");
            opt.value = "";
            opt.textContent = message;
            slotSelect.appendChild(opt);
            slotSelect.disabled = true;
            slotSelect.required = false;
            slotHint.textContent = hint || "";
        }

        async function refreshSlots() {
            if (!slotSelect) {
                return;
            }
            slotWrap.classList.remove("d-none");
            const doctorId = doctorSelect && !doctorSelect.disabled ? parseInt(doctorSelect.value, 10) : NaN;
            const dateStr = dateInput.value;
            if (!doctorId || !dateStr) {
                resetSlots("اختر الطبيب والتاريخ أولاً");
                return;
            }
            const requestId = ++slotRequest;
            resetSlots("جاري التحميل...");
            try {
                const schedule = await rpc("x_hotel_doctor_schedule", "search_read", [[["x_doctor_id", "=", doctorId]]], {
                    fields: ["x_weekday", "x_start", "x_end", "x_slot_minutes"],
                });
                if (requestId !== slotRequest) {
                    return;
                }
                if (!schedule.length) {
                    // doctor without working hours: no fixed time, the clinic will contact the patient
                    resetSlots("بدون موعد محدد", "سيتم التواصل معك لتحديد الوقت.");
                    slotWrap.classList.add("d-none");
                    return;
                }
                const parts = dateStr.split("-").map(function (p) { return parseInt(p, 10); });
                const day = new Date(parts[0], parts[1] - 1, parts[2]);
                const weekday = String((day.getDay() + 6) % 7); // Monday = 0 (Python convention)
                const lines = schedule.filter(function (l) { return l.x_weekday === weekday; });
                if (!lines.length) {
                    resetSlots("الطبيب غير متاح في هذا اليوم", "يرجى اختيار يوم آخر.");
                    return;
                }
                const busy = await rpc("x_hotel_busy_slot", "search_read", [[["x_doctor_id", "=", doctorId], ["x_date", "=", dateStr]]], {
                    fields: ["x_slot"],
                });
                if (requestId !== slotRequest) {
                    return;
                }
                const busySet = new Set(busy.map(function (b) { return b.x_slot; }));
                const now = new Date();
                const isToday = now.getFullYear() === parts[0] && now.getMonth() === parts[1] - 1 && now.getDate() === parts[2];
                const nowMinutes = now.getHours() * 60 + now.getMinutes();
                const slots = [];
                lines.forEach(function (l) {
                    const step = l.x_slot_minutes || 30;
                    const start = Math.round(l.x_start * 60);
                    const end = Math.round(l.x_end * 60);
                    for (let m = start; m + step <= end; m += step) {
                        const label = minutesToSlot(m);
                        if (!busySet.has(label) && !(isToday && m <= nowMinutes) && slots.indexOf(label) === -1) {
                            slots.push(label);
                        }
                    }
                });
                slots.sort();
                if (!slots.length) {
                    resetSlots("لا توجد مواعيد متاحة", "كل المواعيد في هذا اليوم محجوزة، يرجى اختيار يوم آخر.");
                    return;
                }
                slotSelect.innerHTML = "";
                const first = document.createElement("option");
                first.value = "";
                first.textContent = "اختر الوقت...";
                slotSelect.appendChild(first);
                slots.forEach(function (label) {
                    const opt = document.createElement("option");
                    opt.value = label;
                    opt.textContent = label;
                    slotSelect.appendChild(opt);
                });
                slotSelect.disabled = false;
                slotSelect.required = true;
                slotHint.textContent = slots.length + " موعد متاح";
            } catch (err) {
                resetSlots("تعذر تحميل المواعيد", err.message);
            }
        }

        // --- examination types filtered by specialty; inpatient booking fields only for types that need it
        const examSelect = document.getElementById("hr_exam_type");
        const specialtySelect = document.getElementById("hr_specialty");
        const examOptions = examSelect ? Array.from(examSelect.querySelectorAll("option[value]:not([value=''])")) : [];
        function refreshStay() {
            const opt = examSelect && examSelect.selectedIndex > 0 ? examSelect.options[examSelect.selectedIndex] : null;
            const needsStay = !!(opt && opt.dataset.admission);
            form.querySelectorAll(".o_hotel_stay").forEach(function (div) {
                div.classList.toggle("d-none", !needsStay);
                div.querySelectorAll("input, select").forEach(function (el) {
                    el.disabled = !needsStay;
                });
            });
        }
        function refreshExamTypes() {
            const sp = specialtySelect ? specialtySelect.value : "";
            examOptions.forEach(function (o) {
                const ok = !sp || o.dataset.specialty === sp;
                o.hidden = !ok;
                o.disabled = !ok;
            });
            if (examSelect.selectedIndex > 0 && examSelect.options[examSelect.selectedIndex].disabled) {
                examSelect.value = "";
            }
            refreshDoctors();
        }

        // --- attending doctor depends on the examination type
        const doctorOptions = doctorSelect ? Array.from(doctorSelect.querySelectorAll("option[data-exams]")) : [];
        function refreshDoctors() {
            if (!examSelect || !doctorSelect) {
                return;
            }
            const examId = examSelect.value;
            const first = doctorSelect.querySelector("option:not([data-exams])");
            doctorOptions.forEach(function (o) {
                const ok = !!examId && o.dataset.exams.split(",").indexOf(examId) !== -1;
                o.hidden = !ok;
                o.disabled = !ok;
            });
            const available = doctorOptions.filter(function (o) { return !o.disabled; });
            doctorSelect.value = "";
            doctorSelect.disabled = available.length === 0;
            doctorSelect.required = available.length > 0;
            first.textContent = !examId
                ? "اختر نوع الكشف أولاً"
                : (available.length ? "اختر الطبيب..." : "لا يوجد أطباء لهذا النوع");
            refreshStay();
            refreshSlots();
        }
        if (examSelect) {
            examSelect.addEventListener("change", refreshDoctors);
            refreshDoctors();
        }
        if (specialtySelect) {
            specialtySelect.addEventListener("change", refreshExamTypes);
        }
        if (doctorSelect) {
            doctorSelect.addEventListener("change", refreshSlots);
        }
        if (dateInput) {
            dateInput.addEventListener("change", refreshSlots);
        }

        // --- insurance details only when paying by insurance
        const paymentSelect = document.getElementById("hr_payment");
        function refreshPayment() {
            const isInsurance = paymentSelect && paymentSelect.value === "insurance";
            form.querySelectorAll(".o_hotel_insurance").forEach(function (div) {
                div.classList.toggle("d-none", !isInsurance);
                div.querySelectorAll("input").forEach(function (input) {
                    input.required = isInsurance;
                    input.disabled = !isInsurance;
                });
            });
        }
        if (paymentSelect) {
            paymentSelect.addEventListener("change", refreshPayment);
            refreshPayment();
        }

        // --- submit
        form.addEventListener("submit", async function (ev) {
            ev.preventDefault();
            errorBox.classList.add("d-none");
            if (!form.checkValidity()) {
                form.classList.add("was-validated");
                showError("يرجى تعبئة جميع الحقول المطلوبة.");
                return;
            }
            const vals = collectValues(form);
            const patientOpt = selectedPatient();
            if (patientOpt) {
                vals.x_patient_id = parseInt(patientOpt.value, 10);
                vals.x_patient_name = patientOpt.dataset.name;
            }
            if (vals.x_checkin_date && vals.x_checkout_date && vals.x_checkout_date <= vals.x_checkin_date) {
                showError("يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول.");
                return;
            }
            const fileInputs = Array.from(form.querySelectorAll("input.o_hotel_doc"));
            for (const input of fileInputs) {
                const file = input.files && input.files[0];
                if (!file) {
                    continue;
                }
                if (file.size > MAX_FILE_SIZE) {
                    showError("حجم الملف " + file.name + " أكبر من 10 ميجابايت.");
                    return;
                }
                vals[input.dataset.field] = await readFileBase64(file);
                vals[input.dataset.field + "_name"] = file.name;
            }
            button.disabled = true;
            try {
                const ids = await rpc("x_hotel_appointment", "create", [[vals]]);
                const id = Array.isArray(ids) ? ids[0] : ids;
                const rows = await rpc("x_hotel_appointment", "read", [[id], ["x_name"]]);
                const ref = rows && rows.length ? rows[0].x_name : "";
                window.location.href = "/patient-registration/thanks?ref=" + encodeURIComponent(ref || "");
            } catch (err) {
                showError(err.message);
                button.disabled = false;
            }
        });
    }

    // ------------------------------------------------------------------ "my requests": cancel
    function initCancelButtons() {
        document.querySelectorAll(".o_hotel_cancel_btn").forEach(function (btn) {
            if (btn.dataset.hotelInit) {
                return;
            }
            btn.dataset.hotelInit = "1";
            btn.addEventListener("click", async function () {
                const reason = window.prompt("هل تريد إلغاء هذا الطلب؟ اكتب سبب الإلغاء (اختياري) ثم اضغط موافق.");
                if (reason === null) {
                    return;
                }
                btn.disabled = true;
                try {
                    await rpc("x_hotel_cancel_request", "create", [[{
                        x_appointment_id: parseInt(btn.dataset.id, 10),
                        x_reason: reason || false,
                    }]]);
                    window.location.reload();
                } catch (err) {
                    window.alert(err.message);
                    btn.disabled = false;
                }
            });
        });
    }

    function init() {
        initRegistrationForm();
        initCancelButtons();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
