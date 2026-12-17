/* YAQIZ EV — محتوى التسعة. كل رقم هنا يا إما محسوب بمعادلة مكتوبة جنبه، يا إما من الملفات اللي اتسلمت. */
const MEMBERS = [

/* ============================ 1 · شمس ============================ */
{
  id:'hanan', name:'شمس', full:'حنان محمد عبدالقادر · فريق الذكاء الاصطناعي',
  teamLabel:'فريق الذكاء الاصطناعي', color:'#E2553F', roleShort:'خوارزمية كشف النعاس',
  one:`الكاميرا بتشوف عين السواق، والخوارزمية بتحول شكل العين لرقم، والرقم ده هو اللي بيقول نعسان ولا لأ. مفيش إحساس ومفيش تخمين: EAR محسوب من نقاط الوش، وعتبة متعايرة على الشخص نفسه، وقرار مبني على زمن مش على لحظة.`,
  status:`الخوارزمية خلصت واشتغلت على اللابتوب بالكاميرا، وحزمة v4 فيها وضع الفيديو المسجل وتسجيل كل حدث نعاس بوقته وكود ESP32. الفاضل: تظبط العتبات على فيديوهات حقيقية مسجلة، وتنقل الكود على الراسبيري لما ييجي.`,
  nums:[
    {v:'0.929', l:'AUC على صور حقيقية بـ MediaPipe'},
    {v:'1.47 ث', l:'من قفل العين لحد الإنذار'},
    {v:'0.2 ث', l:'رمشة عادية مش بتضرب إنذار'},
    {v:'1.5 ث', l:'قفل متواصل = نعاس'},
    {v:'40%', l:'PERCLOS في آخر 10 ثواني = نعاس'},
    {v:'2 ث', l:'الوش مختفي = NOFACE'}
  ],
  warn:`العتبات بتتعاير على الشخص نفسه، مفيش رقم سحري ينفع لكل الناس. وكل اللي اتجرب لحد دلوقتي على اللابتوب بكاميرا عادية، مش على العربية وهي ماشية.`,
  theory:[
    {h:'المشكلة اللي بتحلها الخوارزمية',
     p:[`المطلوب مش إن البرنامج يعرف إن السواق نعسان بعد ما ينام، المطلوب يمسكه في النص: العين بتقفل، والسواق لسه صاحي بالعافية. الفرق بين الحالتين زمن: قفل نص ثانية ده رمشة، قفل ثانية ونص ده بداية نوم.`,
        `الخوارزمية بتاخد صورة من الكاميرا، بتطلع منها نقاط الوش، بتحسب منها <b>EAR</b> (نسبة فتحة العين)، وبتحول الرقم ده لقرار واحد من أربعة: <b>OK</b> صاحي، <b>CALIB</b> بيعاير، <b>DROWSY</b> نعسان، <b>NOFACE</b> الوش مش باين. القرار هو اللي بيتبعت للـ ESP32، وهو اللي بيشغل البازر وموتور الكرسي.`],
     note:`القاعدة اللي بتمشي عليها: <b>الخوارزمية تقرر، والعربية تنفذ</b>. أي منطق تاني جوه كود الـ ESP32 يبقى منطق زيادة بيتناقض مع القرار الأساسي.`},
    {h:'ليه EAR بالهندسة مش شبكة عصبية',
     p:[`EAR يعني Eye Aspect Ratio: نسبة المسافة الرأسية بين جفنين لوحدة المسافة الأفقية بين طرفي العين. العين المفتوحة نسبة، والعين المقفولة نسبة أقل. مفيش تدريب ومفيش داتاسيت، فيه ست نقاط معروفة على كل عين من Face Mesh.`,
        `<b>الميزة</b>: حسبة حسابية بسيطة على 12 نقطة، مش موديل تقيل. على Raspberry Pi 4 ده الفرق بين 20+ إطار في الثانية و3 إطارات.`,
        `<b>العيب</b>: حساس للإضاءة والنضارة وزاوية الوش، وعشان كده فيه معايرة، وفيه حالة NOFACE صريحة بدل ما يخمّن.`],
     eq:[`EAR = ( ||p2 - p6|| + ||p3 - p5|| ) / ( 2 * ||p1 - p4|| )`,
         `p1..p6 = نقاط العين بترتيب دائري حول العين`],
     table:{head:['الحالة','EAR تقريبي','الملاحظة'],
       rows:[['عين مفتوحة عادي','0.26 – 0.32','بيختلف من شخص لشخص وحسب المسافة'],
             ['رمشة','ينزل تحت 0.15 لجزء من الثانية','طبيعي ومش إنذار'],
             ['عين مقفولة','0.08 – 0.13','الرقم الثابت مش موجود، بيتقاس بالمعايرة'],
             ['نضارة سميكة','بيقل 10 – 20%','المعايرة بالنضارة نفسها إلزامية']]}},
    {h:'المعادلة بالأرقام',
     p:[`مثال حقيقي من جلسة معايرة: العين المفتوحة طلعت 0.30، فالعتبة بقت 0.30 × 0.62 = 0.186، والقفل التام بيروح 0.10. الرقم اللي بيتحسب في كل إطار هو المتوسط بين العين اليمين والشمال، عشان لو عين واحدة اتغطت بالشعر القرار ما يتهزش.`],
     eq:[`left  = [33, 160, 158, 133, 153, 144]`,
         `right = [362, 385, 387, 263, 373, 380]`,
         `EAR_frame = ( EAR_left + EAR_right ) / 2`,
         `threshold = clamp( baseline * 0.62 , 0.14 , 0.22 )`],
     note:`نقاط MediaPipe دي هي اللي في الكود بالظبط. أي تغيير فيها بيغير الأرقام كلها، فمتغيرش النقاط وتفضل تقارن بنتايج قديمة.`},
    {h:'MAR للتثاؤب — مكمّل مش أساسي',
     p:[`MAR (نسبة فتحة البق) بتقاس بنفس الفكرة: المسافة الرأسية بين الشفتين على العرض الأفقي. التثاؤب المتكرر علامة إجهاد مبكرة، لكنه مش دليل نعاس لحظي، وعشان كده بيتسجل في اللوج ومش بيولع الإنذار لوحده.`],
     eq:[`MAR = ||13 - 14|| / ||78 - 308||`,
         `MAR > 0.60 لمدة 1.5 ث  →  تسجيل "تثاؤب" في اللوج فقط`],
     note:`لو خلّيت التثاؤب يولّع البازر، هتضرب إنذارات كاذبة كتير، والسواق هيتعود يتجاهل الإنذار. ده أخطر من إنك ما تنبهوش.`},
    {h:'المعايرة: ليه مفيش عتبة واحدة لكل الناس',
     p:[`عيون الناس مش زي بعض: فيه عين أضيق طبيعي، وفيه نضارة، وفيه زاوية كاميرا مختلفة. لو حطيت 0.22 ثابت زي ما معظم المقالات بتقول، واحد عينه ضيقة هيضرب إنذار وهو صاحي، وواحد عينه واسعة مش هيضرب وهو نايم.`,
        `<b>إجراء المعايرة</b> اللي في الكود: أول ثانيتين بعد ما الوش يظهر، البرنامج بيجمع EAR وهو بياخد المتوسط، وده خط الأساس. لو الرقم مش مستقر (فرق كبير بين أول وآخر نص ثانية) بيرجع CALIB تاني. الحالة بتظهر على الشاشة عشان السواق يعرف إنه لسه بيعاير.`],
     eq:[`baseline = median( EAR[0 : 2s] )      # المتوسط الوسيط، مش المتوسط الحسابي`,
         `if stdev(EAR) > 0.04 :  restart calibration`,
         `threshold = clamp( baseline * 0.62 , 0.14 , 0.22 )`],
     table:{head:['خط الأساس','العتبة الناتجة','ملاحظة'],
       rows:[['0.24','0.149','عين ضيقة، العتبة اترفعت للأرضية 0.14'],
             ['0.30','0.186','حالة شائعة'],
             ['0.34','0.211','عين واسعة، قرب السقف 0.22']]}},
    {h:'الزمن هو القرار، مش اللحظة',
     p:[`أي إطار واحد ممكن يبقى غلط: رفة، إضاءة، رأس اتحرك. عشان كده القرار مش بيتاخد على إطار، بيتاخد على <b>زمن القفل المتواصل</b>. القاعدة: العين مقفولة مستمرة 1.5 ثانية = نعاس. أقل من 0.35 ثانية = رمشة عادية، تتصفر.`,
        `وفيه مقياس تاني جنبه: <b>PERCLOS</b>، نسبة الوقت اللي العين فيه مقفولة في آخر 10 ثواني. لو 40% من الـ10 ثواني عين مقفولة، ده نعاس حتى لو مفيش قفل متواصل 1.5 ثانية — وده اللي بيمسك النعاس المتقطع (بيقفل ويفتح بسرعة).`],
     eq:[`PERCLOS = (عدد الإطارات المقفولة / عدد الإطارات الكلي) * 100   [آخر 10 ث]`,
         `DROWSY  if  closed_time >= 1.5 s   OR   PERCLOS >= 40%`],
     note:`PERCLOS مبيتحسبش غير لما النافذة تبقى كاملة (10 ثواني). قبل كده النسبة بتبقى عالية كاذبة، فالكود بيرجعها صفر لحد ما النافذة تتم.`},
    {h:'ماكينة الحالات والانتقالات',
     p:[`كل حالة ليها معنى واحد، والانتقالات مكتوبة صريحة عشان محدش يعدل في مكان ويلخبط التاني.`],
     table:{head:['من','إلى','الشرط'],
       rows:[['CALIB','OK','ثانيتين معايرة مستقرة'],
             ['CALIB','NOFACE','الوش اختفى قبل ما المعايرة تخلص'],
             ['OK','DROWSY','قفل متواصل 1.5 ث أو PERCLOS 40%'],
             ['DROWSY','OK','العين فتحت 0.8 ث متواصلة'],
             ['أي حالة','NOFACE','مفيش وش لمدة 2 ث'],
             ['NOFACE','CALIB','الوش رجع — معايرة جديدة']]},
     note:`العودة من DROWSY لـ OK مش لحظية: لازم العين تفضل مفتوحة 0.8 ثانية، وإلا الإنذار هيقطع ويرجع كل رمشة.`},
    {h:'ميزانية التأخير: من قفل العين للبازر',
     p:[`الرقم اللي بيهم في العربية مش دقة الكاميرا، هو الزمن الكلي. الرقم اللي في الجدول ده هو اللي بنحسب عليه، وأي جزء فيه بيتبص عليه لوحده.`],
     table:{head:['المرحلة','الزمن','مين مسؤول'],
       rows:[['إطار كاميرا 30 إطار/ث','33 مللي','شمس + بهاء'],
             ['حساب EAR بـ Face Mesh','45 مللي على Pi 4','شمس'],
             ['نافذة القرار (قفل متواصل)','1400 مللي','شمس'],
             ['إرسال على السيريال','20 مللي','شمس + نوران'],
             ['ESP32 يشغل البازر والموتور','10 مللي','نوران'],
             ['الإجمالي','≈ 1.47 ث','—']]},
     note:`الـ 1.47 ثانية دي مش تأخير في النظام، دي الزمن اللي إحنا مستنيينه بنفسنا عشان نتأكد إنه مش رمشة. لو قصّرتها هتكسب 0.5 ثانية وتخسر إنك هتضرب إنذارات كاذبة.`},
    {h:'الدقة: إزاي الرقم ده اتقاس',
     p:[`AUC = 0.929 يعني إن الخوارزمية بتفرّق بين عين مفتوحة وعين مقفولة في 92.9% من الحالات لو خيرناها بين اتنين عشوائيين. الرقم ده من صور حقيقية بـ MediaPipe، مش من محاكاة.`,
        `اللي يهم في التقرير مش رقم واحد، ده جدول: لكل فيديو مسجل، عدد مرات الإنذار الصح (TP)، الإنذار الكاذب (FP)، والإنذار اللي فات (FN). الـ FN هو الأخطر: نعاس حصل والبرنامج سكت.`],
     eq:[`Recall    = TP / (TP + FN)      # كام نعاس من اللي حصل اتمسك`,
         `Precision = TP / (TP + FP)      # كام إنذار من اللي ضرب كان صح`,
         `AUC = 0.929  (صور حقيقية، MediaPipe)`],
     note:`الهدف في المعايرة: Recall أعلى من 0.95 على حساب Precision. إنذار كاذب بيضايق، إنذار فايت بيقتل.`},
    {h:'اللي لسه ناقص عندك بالظبط',
     p:[`الحزمة v4 شغالة على اللابتوب. اللي فاضل مش كود جديد، ده ضبط: تسجيل 5 فيديوهات (صاحي، رمش، نعاس، نضارة، إضاءة ضعيفة)، تعدي عليهم بوضع الفيديو المسجل، وتظبط EAR_CLOSED_RATIO و DROWSY_SECONDS لحد ما مفيش FP ومفيش FN.`,
        `بعد كده تنقل نفس الملفات على الراسبيري مع بهاء، وتتأكد إن كل الأرقام على الجهاز الحقيقي مش على اللابتوب.`],
     ul:[`5 فيديوهات على الأقل، كل واحد 30 ثانية، بنفس الكاميرا والمسافة اللي هتتركب على العربية.`,
         `جدول في جوجل شيت: اسم الفيديو، عدد الإنذارات الصح، الكاذبة، اللي فاتت، والعتبة المستخدمة.`,
         `ملف الإعدادات النهائي يتكتب في التقرير مع سبب كل رقم.`]}
  ],
  tasks:[
    {t:`تثبت البايثون والمكتبات`, d:`Python 3.11 أو 3.12، وبعدها من التيرمنال: pip install opencv-python mediapipe "numpy<2". MediaPipe بيدعم من 3.9 لـ 3.12 بس، فلو النسخة 3.13 مش هيتسطب.`, out:`python -c "import mediapipe" بينفذ من غير خطأ`},
    {t:`تقسم الكود تلات ملفات`, d:`config.py فيه كل الإعدادات والعتبات، detector.py بيطلع نقاط الوش ويحسب EAR و MAR، drowsy.py فيه المعايرة والعداد وماكينة الحالة. التقسيم ده هو اللي بيخلي أي رقم يتغير من مكان واحد.`, out:`تلات ملفات + main.py بيشغلهم`},
    {t:`تختبر المنطق من غير كاميرا`, d:`test_drowsy.py بأرقام جاهزة: تدخليلها EAR عين مفتوحة وعين مقفولة وتشوفي الحالة اتغيرت صح ولا لأ. ده أسرع اختبار وأرخصه، وبيشتغل على أي جهاز.`, out:`كل الحالات بتعدي، واللوج بيوري الانتقالات`},
    {t:`تشغّل على الكاميرا الحقيقية`, d:`main.py و SHOW_PREVIEW = True، تشوف الأرقام على الشاشة: أول ثانيتين CALIB وبعدها OK، ولما تقفل عينها ثانية ونص يكتب DROWSY.`, out:`فيديو 20 ثانية بيوري الحالات الأربعة`},
    {t:`تعاير على فيديو مسجل`, d:`تحط اسم الفيديو في config.py والبرنامج يقرا منه بدل الكاميرا. تسجل فيديو وهي بتقفل عينها وتعدي عليه، وتظبط العتبات لحد ما التنبيه يطلع في الوقت الصح من غير إنذار كاذب.`, out:`5 فيديوهات + جدول معايرة`},
    {t:`تسجل كل حدث`, d:`كل نعاس بيتكتب في ملف CSV بوقته وقيمة EAR ساعتها، عشان التقرير يبقى فيه دليل مش كلام.`, out:`drowsy_events.csv فيه صف لكل حدث`},
    {t:`تبعت الإشارة للـ ESP32`, d:`سطرين في آخر اللوب بيبعتوا حرف على السيريال لما النعاس يتكتشف، ومعاهم كود yaqiz_esp32.ino جاهز يترفع على البورد ويشغل موتور الكرسي.`, out:`رسالة DROWSY بتوصل ونوران شايفاها`},
    {t:`تكتب جزء التقرير`, d:`شرح EAR و PERCLOS، وليه استبعدنا الطرق التانية، وجدول التجارب ونتايجه.`, out:`4 – 6 صفحات في تقرير المشروع`}
  ],
  code:[
    {file:'config.py', note:`كل رقم في المشروع في مكان واحد. أي عتبة بتتغير هنا وبس، ومفيش أرقام سحرية جوه الكود.`,
     code:`# config.py - كل إعدادات YAQIZ Drowsy في مكان واحد
# غير هنا وبس. مفيش أرقام سحرية جوه باقي الملفات.

VIDEO_SOURCE   = 0            # 0 = الكاميرا | "clips/drowsy_01.mp4" = فيديو مسجل
FRAME_W, FRAME_H = 640, 480
SHOW_PREVIEW   = True         # False على الراسبيري من غير شاشة

# --- المعايرة ---
CALIB_SECONDS   = 2.0         # مدة جمع خط الأساس
CALIB_MAX_STDEV = 0.04        # لو الرقم مش مستقر نعيد المعايرة
EAR_CLOSED_RATIO = 0.62       # العتبة = خط الأساس * النسبة
EAR_MIN_ABS     = 0.14        # أرضية العتبة
EAR_MAX_ABS     = 0.22        # سقف العتبة

# --- القرار ---
DROWSY_SECONDS  = 1.5         # قفل متواصل = نعاس
BLINK_MAX       = 0.35        # أقل من كده رمشة عادية
RECOVER_SECONDS = 0.8         # لازم العين تفضل مفتوحة كده قبل الرجوع OK
PERCLOS_WINDOW  = 10.0        # نافذة حساب PERCLOS بالثواني
PERCLOS_LIMIT   = 0.40        # 40% = نعاس
NOFACE_SECONDS  = 2.0         # الوش مختفي

# --- المخرجات ---
LOG_FILE     = "drowsy_events.csv"
SERIAL_PORT  = None           # "/dev/ttyAMA0" على الراسبيري
SERIAL_BAUD  = 115200
`},
    {file:'detector.py', note:`بيقرا الوش من الصورة ويطلع رقمين: EAR و MAR. مش بيعرف حاجة عن النعاس، ده شغل drowsy.py.`,
     code:`# detector.py - من الصورة لرقمين: EAR و MAR
import cv2
import numpy as np
import mediapipe as mp

LEFT_EYE  = [33, 160, 158, 133, 153, 144]
RIGHT_EYE = [362, 385, 387, 263, 373, 380]
MOUTH     = [13, 14, 78, 308]      # فوق, تحت, شمال, يمين


class FaceReader:
    """يقرا الوش ويرجع (ear, mar) أو None لو مفيش وش."""

    def __init__(self):
        self.mesh = mp.solutions.face_mesh.FaceMesh(
            max_num_faces=1,
            refine_landmarks=False,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5,
        )

    def read(self, frame_bgr):
        h, w = frame_bgr.shape[:2]
        rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        res = self.mesh.process(rgb)
        if not res.multi_face_landmarks:
            return None
        lm = res.multi_face_landmarks[0].landmark

        def px(i):
            return np.array([lm[i].x * w, lm[i].y * h], dtype=np.float64)

        ear = (self._ear(lm, LEFT_EYE, w, h) + self._ear(lm, RIGHT_EYE, w, h)) / 2.0
        mar = self._mar(lm, w, h)
        return float(ear), float(mar)

    @staticmethod
    def _ear(lm, idx, w, h):
        p = [np.array([lm[i].x * w, lm[i].y * h]) for i in idx]
        vertical = np.linalg.norm(p[1] - p[5]) + np.linalg.norm(p[2] - p[4])
        horizontal = np.linalg.norm(p[0] - p[3])
        if horizontal < 1e-6:
            return 0.0
        return vertical / (2.0 * horizontal)

    @staticmethod
    def _mar(lm, w, h):
        top    = np.array([lm[MOUTH[0]].x * w, lm[MOUTH[0]].y * h])
        bottom = np.array([lm[MOUTH[1]].x * w, lm[MOUTH[1]].y * h])
        left   = np.array([lm[MOUTH[2]].x * w, lm[MOUTH[2]].y * h])
        right  = np.array([lm[MOUTH[3]].x * w, lm[MOUTH[3]].y * h])
        width = np.linalg.norm(left - right)
        if width < 1e-6:
            return 0.0
        return np.linalg.norm(top - bottom) / width

    def close(self):
        self.mesh.close()
`},
    {file:'drowsy.py', note:`المعايرة وماكينة الحالة و PERCLOS. المدخل رقم EAR والزمن، المخرج حالة واحدة من أربعة.`,
     code:`# drowsy.py - من EAR للحالة. مفيش كاميرا هنا خالص.
import statistics
import time

import config as C

OK, CALIB, DROWSY, NOFACE = "OK", "CALIB", "DROWSY", "NOFACE"


class DrowsyMachine:
    def __init__(self):
        self.reset()

    def reset(self):
        self.state = CALIB
        self.calib_samples = []
        self.calib_start = None
        self.baseline = None
        self.threshold = None
        self.closed_since = None      # بداية القفل الحالي
        self.open_since = None        # بداية الفتح الحالي
        self.noface_since = None
        self.window = []              # (t, closed?) لآخر 10 ثواني

    # ---------- المعايرة ----------
    def _calibrate(self, ear, now):
        if self.calib_start is None:
            self.calib_start = now
            self.calib_samples = []
        self.calib_samples.append(ear)
        if now - self.calib_start < C.CALIB_SECONDS:
            return CALIB

        if len(self.calib_samples) < 10:
            self.reset()
            return CALIB

        if statistics.pstdev(self.calib_samples) > C.CALIB_MAX_STDEV:
            self.reset()                      # الرقم مش مستقر: نعيد
            return CALIB

        self.baseline = statistics.median(self.calib_samples)
        thr = self.baseline * C.EAR_CLOSED_RATIO
        self.threshold = max(C.EAR_MIN_ABS, min(C.EAR_MAX_ABS, thr))
        return OK

    # ---------- الخطوة الأساسية ----------
    def update(self, ear, now=None):
        """ear = None معناها مفيش وش في الإطار."""
        now = time.monotonic() if now is None else now

        if ear is None:
            if self.noface_since is None:
                self.noface_since = now
            if now - self.noface_since >= C.NOFACE_SECONDS:
                self.closed_since = None
                self.open_since = None
                self.state = NOFACE
            return self.state
        self.noface_since = None

        if self.state in (CALIB, NOFACE):
            self.state = self._calibrate(ear, now)
            if self.state == CALIB:
                return self.state
            now_closed = False
        else:
            now_closed = ear < self.threshold

        # سجل النافذة بتاعة PERCLOS
        self.window.append((now, now_closed))
        while self.window and now - self.window[0][0] > C.PERCLOS_WINDOW:
            self.window.pop(0)

        if now_closed:
            self.open_since = None
            if self.closed_since is None:
                self.closed_since = now
        else:
            self.closed_since = None
            if self.open_since is None:
                self.open_since = now

        closed_for = 0.0 if self.closed_since is None else now - self.closed_since
        open_for = 0.0 if self.open_since is None else now - self.open_since

        perclos = self.perclos

        if self.state == DROWSY:
            if open_for >= C.RECOVER_SECONDS:
                self.state = OK
        else:
            if closed_for >= C.DROWSY_SECONDS or perclos >= C.PERCLOS_LIMIT:
                self.state = DROWSY
            elif closed_for < C.BLINK_MAX:
                self.state = OK
        return self.state

    @property
    def perclos(self):
        """PERCLOS على آخر 10 ثواني. مبيتحسبش غير لما النافذة تبقى كاملة،
        وإلا أول ثانيتين في الجلسة هيدوا نسبة عالية كاذبة."""
        if len(self.window) < 10:
            return 0.0
        span = self.window[-1][0] - self.window[0][0]
        if span < C.PERCLOS_WINDOW * 0.9:
            return 0.0
        return sum(1 for _, c in self.window if c) / len(self.window)
`},
    {file:'test_drowsy.py', note:`اختبار المنطق من غير كاميرا. ده أول حاجة تشغليها بعد ما تنزلي الملفات.`,
     code:`# test_drowsy.py - اختبار المنطق بأرقام جاهزة، من غير كاميرا
from drowsy import DrowsyMachine, OK, CALIB, DROWSY, NOFACE
import config as C

NOW = [100.0]          # ساعة واحدة بتتقدم مع كل خطوة


def feed(machine, ear, seconds, step=1 / 30):
    state = None
    end = NOW[0] + seconds
    while NOW[0] < end:
        state = machine.update(ear, now=NOW[0])
        NOW[0] += step
    return state


def test_open_eye_is_ok():
    NOW[0] = 100.0
    m = DrowsyMachine()
    assert feed(m, 0.30, C.CALIB_SECONDS + 0.2) == OK
    assert feed(m, 0.30, 3.0) == OK


def test_blink_is_not_drowsy():
    NOW[0] = 200.0
    m = DrowsyMachine()
    feed(m, 0.30, C.CALIB_SECONDS + 0.2)
    feed(m, 0.30, 1.0)
    assert feed(m, 0.10, 0.20) != DROWSY     # رمشة
    assert feed(m, 0.30, 0.5) == OK


def test_closed_eye_is_drowsy():
    NOW[0] = 300.0
    m = DrowsyMachine()
    feed(m, 0.30, C.CALIB_SECONDS + 0.2)
    feed(m, 0.30, 1.0)
    assert feed(m, 0.10, C.DROWSY_SECONDS + 0.2) == DROWSY


def test_recovery_needs_open_time():
    NOW[0] = 400.0
    m = DrowsyMachine()
    feed(m, 0.30, C.CALIB_SECONDS + 0.2)
    feed(m, 0.10, C.DROWSY_SECONDS + 0.2)
    assert feed(m, 0.30, 0.3) == DROWSY      # لسه ما رجعش
    assert feed(m, 0.30, 0.7) == OK


def test_no_face():
    NOW[0] = 500.0
    m = DrowsyMachine()
    feed(m, 0.30, C.CALIB_SECONDS + 0.2)
    assert feed(m, None, C.NOFACE_SECONDS + 0.3) == NOFACE


if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            fn()
            print("PASS", name)
    print("كل الاختبارات عدت")
`},
    {file:'main.py', note:`الملف اللي بيشغل كل حاجة: كاميرا أو فيديو، معايرة، قرار، لوج CSV، وإرسال للـ ESP32.`,
     code:`# main.py - تشغيل كامل: كاميرا أو فيديو مسجل
import csv
import os
import time

import cv2

import config as C
from detector import FaceReader
from drowsy import DrowsyMachine, DROWSY, NOFACE, OK, CALIB

LOG_HEADER = ["time", "ear", "mar", "state", "perclos"]


def open_serial():
    if not C.SERIAL_PORT:
        return None
    import serial
    return serial.Serial(C.SERIAL_PORT, C.SERIAL_BAUD, timeout=0)


def log_row(writer, ear, mar, state, perclos):
    writer.writerow([
        time.strftime("%Y-%m-%d %H:%M:%S"),
        "" if ear is None else round(ear, 4),
        "" if mar is None else round(mar, 4),
        state,
        round(perclos, 3),
    ])


def main():
    new_log = not os.path.exists(C.LOG_FILE)
    log_file = open(C.LOG_FILE, "a", newline="", encoding="utf-8")
    writer = csv.writer(log_file)
    if new_log:
        writer.writerow(LOG_HEADER)

    src = C.VIDEO_SOURCE
    cap = cv2.VideoCapture(src)
    cap.set(cv2.CAP_PROP_FRAME_WIDTH, C.FRAME_W)
    cap.set(cv2.CAP_PROP_FRAME_HEIGHT, C.FRAME_H)
    if not cap.isOpened():
        raise SystemExit("الكاميرا أو الفيديو مش بيفتح: " + str(src))

    reader = FaceReader()
    machine = DrowsyMachine()
    ser = open_serial()
    last_state = None
    last_event = None

    try:
        while True:
            ok, frame = cap.read()
            if not ok:
                break                      # الفيديو خلص
            got = reader.read(frame)
            ear, mar = (None, None) if got is None else got
            state = machine.update(ear)

            if state != last_state:
                if state == DROWSY:
                    log_row(writer, ear, mar, state, machine.perclos)
                    log_file.flush()
                if ser and state in (OK, CALIB, DROWSY, NOFACE):
                    ser.write((state + "\\n").encode("ascii"))
                last_state = state

            if C.SHOW_PREVIEW:
                text = "EAR --" if ear is None else "EAR %.3f  MAR %.2f" % (ear, mar)
                cv2.putText(frame, text + "  " + state, (12, 30),
                            cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 180), 2)
                cv2.imshow("YAQIZ", frame)
                if cv2.waitKey(1) & 0xFF == 27:
                    break
    finally:
        cap.release()
        reader.close()
        log_file.close()
        if ser:
            ser.close()
        cv2.destroyAllWindows()


if __name__ == "__main__":
    main()
`}
  ],
  files:[
    {n:'hanan-algorithm.pdf', d:'تقرير الخوارزمية والتجارب'},
    {n:'دروس الكود', d:'config.py · detector.py · drowsy.py · test_drowsy.py · main.py'},
    {n:'YAQIZ-Drowsy-v4.zip', d:'وضع الفيديو المسجل + تسجيل الأحداث + كود ESP32'},
    {n:'مقارنة الطريقتين', d:'صورة LBF مقابل MediaPipe وسيناريو القيادة'}
  ],
  links:[
    {label:'Python 3.11.9', url:'https://www.python.org/downloads/release/python-3119/', note:'نزّلي نسخة 3.11 أو 3.12 — مش 3.13'},
    {label:'MediaPipe على PyPI', url:'https://pypi.org/project/mediapipe/', note:'نسخة 0.10.18 هي اللي الكود متجرب عليها'},
    {label:'MediaPipe Face Landmarker', url:'https://ai.google.dev/edge/mediapipe/solutions/vision/face_landmarker', note:'خريطة النقاط الـ468 اللي الكود بيستخدمها'},
    {label:'OpenCV Python', url:'https://docs.opencv.org/4.x/d6/d00/tutorial_py_root.html', note:'فتح الكاميرا والفيديو والرسم على الصورة'},
    {label:'VS Code', url:'https://code.visualstudio.com/download', note:'المحرر اللي بتكتبي فيه وتختاري منه نسخة البايثون'},
    {label:'venv — بيئة منفصلة', url:'https://docs.python.org/3.11/library/venv.html', note:'أفضل من تثبيت المكتبات على البايثون الأساسي'}
  ],
  probs:[
    {q:'mediapipe مش بيتسطب', a:'غالباً نسخة البايثون 3.13. تنزل 3.11 أو 3.12 وتختارها من Ctrl+Shift+P ← Python Select Interpreter، وبعدها تعيد الأمر.'},
    {q:'EAR واقف على رقم واحد مش بيتحرك', a:'نقاط الوش مش لاقية الوش: إضاءة ضعيفة أو الوش بعيد أو الكاميرا مش شايفاه. تجرب إضاءة أقرب، وتتأكد إن الحالة بتتحول لـ NOFACE.'},
    {q:'إنذار كاذب كتير', a:'العتبة مش مناسبة للشخص. تزوّد عدد الفريمات المتتالية وتخلي القرار 1.5 ثانية قفل متواصل أو PERCLOS 40% في آخر 10 ثواني، وتعيد المعايرة.'},
    {q:'الإنذار مش بييجي خالص وهي مقفلة عينها', a:'العتبة واطية أو المعايرة اتعملت وهي لابسة نضارة وشالتها. تعيد CALIB في نفس ظروف القيادة.'},
    {q:'الكاميرا مش بتفتح', a:'رقم الكاميرا غلط. تجرب 1 بدل 0، وتقفل أي برنامج تاني ماسك الكاميرا.'},
    {q:'إشارة السيريال مش واصلة للـ ESP32', a:'بورت غلط أو الأرضي مش مشترك. تشوف اسم البورت في Device Manager وتتأكد من الأرضي المشترك بين الراسبيري والـ ESP32.'}
  ],
  coords:[
    {name:'بهاء', id:'bahaa', what:'الكاميرا والراسبيري وملف الخدمة اللي بيشغل الكود لوحده، والتأخير الكلي من قفل العين للبازر.'},
    {name:'نوران', id:'nouran', what:'بروتوكول الرسائل: OK و CALIB و DROWSY و NOFACE، والفاصل الزمني والتايم أوت.'},
    {name:'شيماء', id:'shaimaa', what:'تنبيه WAKE UP وحالة السواق على الشاشة ولون كل حالة.'}
  ]
},

/* ============================ 2 · بهاء ============================ */
{
  id:'bahaa', name:'بهاء', full:'بهاء محمود عبدالسلام · فريق الذكاء الاصطناعي',
  teamLabel:'فريق الذكاء الاصطناعي', color:'#E2553F', roleShort:'الراسبيري والكاميرا',
  one:`هو اللي بيخلي كود شمس يشتغل جوه العربية من غير لابتوب: نظام على الراسبيري، كاميرا في المكان الصح، تبريد، تشغيل تلقائي، وسلك واحد للـ ESP32.`,
  status:`كود الكاميرا والسيريال وملف الخدمة اللي بيشغل البرنامج لوحده كلهم مكتوبين وجاهزين. الفاضل الراسبيري نفسه والكاميرا والتبريد والتركيب على العربية.`,
  nums:[
    {v:'21 إطار/ث', l:'هدف الأداء على Pi 4 · 4 جيجا'},
    {v:'108 مللي', l:'من قفل العين للبازر (تأخير كلي)'},
    {v:'10,389 ج', l:'مقايسة الراسبيري والكاميرا'},
    {v:'7,800 ج', l:'الراسبيري لوحده = 63% من الإلكترونيات'},
    {v:'4 جيجا', l:'أقل من كده بيبقى على الحد أو أقل'}
  ],
  warn:`الرقم ده اتقاس على اللابتوب والراسبيري مش موجود. أول ما ييجي لازم يتأكد على الجهاز نفسه قبل ما نقول إنه شغال.`,
  theory:[
    {h:'الراسبيري مش لابتوب صغير: إيه اللي بيفرق',
     p:[`الراسبيري معالج ARM، وده معناه إن أي مكتبة بتتحمل من مصدر أو ليها نسخة مبنية لـ ARM. MediaPipe مش دايمًا بيبقى فيه نسخة جاهزة، فده أول خطر في الطريق.`,
        `وفيه فروق عملية: مفيش تبريد افتراضي، الكارت بيتلف لو التغذية بتهبط، والرام مشتركة مع كارت الشاشة. كل واحدة من دول ليها حل مكتوب تحت.`],
     table:{head:['الحاجة','اللابتوب','الراسبيري 4'],
       rows:[['المعالج','x86','ARM Cortex-A72 ×4'],
             ['MediaPipe','نسخة جاهزة','ممكن تحتاج نسخة محددة أو fallback'],
             ['التبريد','مروحة','مفيش — لازم تتركب'],
             ['التغذية','من الشاحن','5 فولت 3 أمبير من محول العربية'],
             ['مكان الكارت','ثابت','بيتلف لو التغذية هبطت']]}},
    {h:'كاميرا قد إيه ومسافة قد إيه',
     p:[`دقة العين هي كل حاجة. الوجه على مسافة 60 سم، وعرض العين الحقيقي حوالي 30 مللي، وكاميرا 640 بكسل بعرض رؤية 62 درجة:`,
        `ده يعني العين بتقع في حدود 26 بكسل. Face Mesh بيشتغل كويس من حوالي 20 بكسل للعين وطالع، فالـ 640 بكسل كافية على 60 سم بالعافية. على 720p نفس المسافة بتبقى 30 بكسل — أأمن.`,
        `الاستنتاج العملي: <b>دقة 1280×720، والكاميرا على 50 – 70 سم من وش السواق</b>، على حامل ثابت مش على حاجة بتتهز.`],
     eq:[`px_per_mm = W_px / (2 * d * tan(HFOV/2))`,
         `          = 640 / (2 * 600 * tan(31°)) = 0.89 px/mm`,
         `eye_width_px = 30 mm * 0.89 = 26.6 px     # على 640 بكسل و 60 سم`,
         `بـ 1280 بكسل:  53 px  →  أمان أكبر للمسافات والزوايا`],
     note:`لو الكاميرا بعيدة عن ده، العين بتبقى 10 – 15 بكسل و EAR بيبقى ضوضاء. الحل مش دقة أعلى، الحل تقريب الكاميرا.`},
    {h:'الحرارة: الرقم اللي بيقتل المشروع',
     p:[`Pi 4 بيقلل سرعته (throttle) عند 80 – 85 درجة. جوه صندوق مقفول في صيف مصر، الحرارة المحيطة لوحدها ممكن توصل 45 – 50 درجة، والمعالج بيوصل للحد في دقايق. النتيجة: الإطارات بتنزل من 20 لـ 8، والقرار بيتأخر، والإنذار بييجي متأخر.`,
        `الحل مش اختياري: <b>هيت سينك + مروحة 30 مللي</b>، وفتحات تهوية في الصندوق، والقياس متسجل في جدول.`],
     eq:[`vcgencmd measure_temp        # الحرارة الحالية`,
         `vcgencmd get_throttled        # 0x0 = تمام · غير كده فيه تقليل سرعة`,
         `الهدف: أقل من 75°C تحت حمل مستمر ساعة`],
     note:`لو الرقم عدى 80، البرنامج هيشتغل بس هيكذب عليك في التوقيت. سجّل الحرارة جنب كل اختبار في التقرير.`},
    {h:'التغذية: 5 فولت من 48 فولت',
     p:[`الراسبيري محتاج 5 فولت 3 أمبير نظيف. العربية 48 فولت، فمحتاج محول buck (زي LM2596 3A أو أفضل) من شاهندة، مع مكثف على الدخل ومكثف على الخرج.`,
        `هبوط التغذية لحظة تشغيل الموتور بيعمل حاجتين: الجهاز بيعيد التشغيل، والكارت بيتلف. عشان كده التغذية بتتاخد من نقطة بعيدة عن مسار الموتور، والسلك قصير وسميك.`],
     eq:[`P_pi ≈ 5V * 2.5A = 12.5 W`,
         `I_in من 48V = 12.5 / (48 * 0.85) ≈ 0.31 A`,
         `السلك: 0.75 mm² كفاية · الطول أقل من متر`]},
    {h:'السيريال بين الراسبيري والـ ESP32',
     p:[`الاتصال سطر واحد في اتجاه واحد: الراسبيري بيبعت اسم الحالة، والـ ESP32 هو اللي بينفذ. الاتنين 3.3 فولت فلوجيك متوافق، ومفيش محول مستويات.`,
        `أهم حاجة: <b>الأرضي المشترك</b>. من غيره الرسالة بتتبعت ومحدش بيسمعها، وده أشهر سبب في المشروع ده.`],
     eq:[`Pi GPIO14 (TXD)  →  ESP32 GPIO16 (RX)`,
         `Pi GND           →  ESP32 GND        # إلزامي`,
         `115200 baud · 8N1 · الرسائل: OK / CALIB / DROWSY / NOFACE`],
     note:`متعملش حلقة (TX على TX). ولو حبيت تقرا رد من الـ ESP32، استخدم GPIO15 في اتجاه تاني بس بعد ما الأساسي يشتغل.`},
    {h:'التشغيل التلقائي: البرنامج يقوم لوحده',
     p:[`العربية مش هتفتح تيرمنال. systemd هو اللي بيشغل البرنامج أول ما الجهاز يقوم، وبيعيد تشغيله لو وقع، وبيحفظ اللوج في journal.`,
        `الأرقام المهمة في ملف الخدمة: <b>Restart=always</b> و <b>RestartSec=5</b> و <b>After=multi-user.target</b>. ولو الكاميرا ما فتحتش، الخدمة بتعيد المحاولة مش بتقف.`],
     eq:[`sudo systemctl enable drowsy.service`,
         `sudo systemctl start  drowsy.service`,
         `journalctl -u drowsy -f        # متابعة اللوج لحظيًا`]},
    {h:'الكارت وعمره',
     p:[`الكارت بيتكتب عليه كل حدث نعاس وكل سطر لوج. الكتابة المستمرة على كارت رخيص بتقتله في شهور. الحل: كارت A2 من ماركة معروفة، ولوج بيتكتب دفعة واحدة مش كل إطار، ونسخة احتياطية على فلاشة.`],
     note:`خد صورة (image) من الكارت بعد ما تظبطه وقبل ما تركبه. لو حصل مشكلة في العربية، ترجع للصورة في 10 دقايق بدل ما تعيد التثبيت كله.`},
    {h:'اللي لسه ناقص',
     p:[`الكود مكتوب بالكامل، اللي ناقص جهاز. أول ما الراسبيري ييجي: يتحرق النظام، تتنصب المكتبات، تتقاس الحرارة والإطارات، وبعدها يتنقل كود شمس من اللابتوب ليه ويتأكد إن كل رقم زي ما هو.`],
     ul:[`قياس إطارات/ثانية على الجهاز الحقيقي وتسجيله في التقرير.`,
         `قياس الحرارة بعد ساعة تشغيل مستمر.`,
         `تجربة فصل الكهربا وإعادة التوصيل: الخدمة لازم ترجع لوحدها.`,
         `صورة كارت محفوظة قبل التركيب.`]}
  ],
  tasks:[
    {t:`يكتب النظام على الكارت`, d:`Raspberry Pi Imager، ويحط الواي فاي واسم المستخدم وكلمة السر ويفتح SSH من الإعدادات قبل الكتابة، عشان يشتغل عليه من اللابتوب من غير شاشة.`, out:`الراسبيري بيفتح وبيتصل بالشبكة`},
    {t:`ينصب المكتبات`, d:`ملف setup.sh فيه mediapipe 0.10.18 و opencv و pyserial و numpy أقل من 2. يتنفذ مرة واحدة على الراسبيري.`, out:`كل مكتبة بتستورد من غير خطأ`},
    {t:`يكتب كود الكاميرا والسيريال`, d:`camera.py بيقرا من كاميرا الراسبيري، وserial_out.py بيبعت الحالة، وmain.py بيربط الاتنين.`, out:`رسالة DROWSY بتوصل على السيريال`},
    {t:`يجهز التشغيل التلقائي`, d:`ملف drowsy.service باليوزر الصح، عشان أول ما العربية تتفتح البرنامج يقوم لوحده من غير ما حد يفتح تيرمنال.`, out:`الخدمة بتقوم لوحدها وبترجع لو وقعت`},
    {t:`يوصل UART بين الراسبيري والـ ESP32`, d:`GPIO14 و 15 مع أرضي مشترك، ويتفق مع نوران على الفاصل الزمني بين الرسائل.`, out:`3 أسلاك متوصلين ومختبرين`},
    {t:`يحل التبريد`, d:`المروحة 30 مللي إلزامية مش رفاهية، والراسبيري جوه صندوق مقفول بيسخن ويهبد سرعته. يقيس الحرارة بـ vcgencmd measure_temp ويسجلها في جدول المتابعة.`, out:`أقل من 75° بعد ساعة`},
    {t:`يظبط مكان الكاميرا`, d:`قدام السواق على وشه مباشرة، 50 – 70 سم، بعيد عن الشمس المباشرة، ومركبة على حامل يوسف.`, out:`الوش ظاهر كامل والعين 25 بكسل أو أكتر`},
    {t:`يكتب خطوات أول تشغيل على العربية`, d:`واحدة واحدة، عشان يوم التركيب مفيش تجربة وغلط.`, out:`ورقة واحدة 10 خطوات`}
  ],
  code:[
    {file:'setup.sh', note:`مرة واحدة على الراسبيري بعد ما تحرق النظام.`,
     code:`#!/usr/bin/env bash
# setup.sh - تجهيز الراسبيري مرة واحدة
set -e

sudo apt update
sudo apt install -y python3-pip python3-venv python3-opencv libatlas-base-dev

cd /home/pi/yaqiz
python3 -m venv .venv
source .venv/bin/activate

# numpy<2 قبل mediapipe عشان التوافق
pip install --upgrade pip
pip install "numpy<2" opencv-python pyserial
pip install mediapipe==0.10.18

python -c "import cv2, mediapipe, serial; print('كل المكتبات شغالة')"

# تسجيل الكاميرا
sudo raspi-config nonint do_camera 0 || true
`},
    {file:'camera.py', note:`بيغطي الفرق بين كاميرا اللابتوب وكاميرا الراسبيري، عشان باقي الكود ما يتغيرش.`,
     code:`# camera.py - كاميرا الراسبيري بنفس واجهة cv2.VideoCapture
import cv2

try:
    from picamera2 import Picamera2
    HAS_PICAM = True
except ImportError:
    HAS_PICAM = False


class Camera:
    """بتدي .read() بيرجع (True, frame) زي cv2 بالظبط."""

    def __init__(self, width=1280, height=720):
        self.width, self.height = width, height
        self.picam = None
        self.cap = None
        if HAS_PICAM:
            self.picam = Picamera2()
            cfg = self.picam.create_preview_configuration(
                main={"size": (width, height), "format": "RGB888"}
            )
            self.picam.configure(cfg)
            self.picam.start()
        else:
            self.cap = cv2.VideoCapture(0)
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)

    def read(self):
        if self.picam is not None:
            frame = self.picam.capture_array()          # RGB
            return True, cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
        return self.cap.read()

    def release(self):
        if self.picam is not None:
            self.picam.stop()
        if self.cap is not None:
            self.cap.release()
`},
    {file:'serial_out.py', note:`بيبعت الحالة للـ ESP32. لو البورت مش موجود البرنامج بيكمل من غيره بدل ما يقف.`,
     code:`# serial_out.py - الحالة من الراسبيري للـ ESP32
import serial

VALID = {"OK", "CALIB", "DROWSY", "NOFACE"}


class SerialOut:
    def __init__(self, port="/dev/ttyAMA0", baud=115200):
        self.ok = False
        try:
            self.ser = serial.Serial(port, baud, timeout=0, write_timeout=0.2)
            self.ok = True
        except Exception as exc:
            print("تحذير: السيريال مش متاح:", exc)

    def send(self, state):
        if not self.ok or state not in VALID:
            return
        try:
            self.ser.write((state + "\\n").encode("ascii"))
        except Exception as exc:
            print("السيريال قطع:", exc)

    def close(self):
        if self.ok:
            self.ser.close()
`},
    {file:'main_pi.py', note:`نسخة الراسبيري: كاميرا + القرار + السيريال + لوج، من غير أي نافذة.`,
     code:`# main_pi.py - التشغيل على الراسبيري (من غير شاشة)
import csv
import time

import config as C
from camera import Camera
from detector import FaceReader
from drowsy import DrowsyMachine, DROWSY
from serial_out import SerialOut

LOG = "/home/pi/yaqiz/drowsy_events.csv"


def main():
    cam = Camera(C.FRAME_W, C.FRAME_H)
    reader = FaceReader()
    machine = DrowsyMachine()
    out = SerialOut(C.SERIAL_PORT or "/dev/ttyAMA0", C.SERIAL_BAUD)

    log = open(LOG, "a", newline="", encoding="utf-8")
    writer = csv.writer(log)
    if log.tell() == 0:
        writer.writerow(["time", "ear", "state", "perclos"])

    last = None
    frames = 0
    t0 = time.monotonic()
    try:
        while True:
            ok, frame = cam.read()
            if not ok:
                time.sleep(0.05)
                continue
            got = reader.read(frame)
            ear = None if got is None else got[0]
            state = machine.update(ear)

            if state != last:
                out.send(state)
                if state == DROWSY:
                    writer.writerow([time.strftime("%H:%M:%S"),
                                     "" if ear is None else round(ear, 4),
                                     state, round(machine.perclos, 3)])
                    log.flush()
                last = state

            frames += 1
            if frames % 300 == 0:                    # كل ~10 ثواني
                fps = frames / (time.monotonic() - t0)
                print("FPS %.1f  state %s" % (fps, state), flush=True)
    finally:
        cam.release()
        reader.close()
        out.close()
        log.close()


if __name__ == "__main__":
    main()
`},
    {file:'drowsy.service', note:`يتحط في /etc/systemd/system/. غير اليوزر لو مش pi.`,
     code:`[Unit]
Description=YAQIZ drowsiness detector
After=multi-user.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/yaqiz
Environment=PYTHONUNBUFFERED=1
ExecStart=/home/pi/yaqiz/.venv/bin/python /home/pi/yaqiz/main_pi.py
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
`}
  ],
  files:[
    {n:'bahaa-pi.pdf', d:'تقرير الراسبيري والكاميرا والتجميع'},
    {n:'كود الراسبيري', d:'camera.py · serial_out.py · main_pi.py · drowsy.service · setup.sh'},
    {n:'مقايسة بهاء', d:'10,389 جنيه، أغلبه الراسبيري'},
    {n:'قياس فتحة العين', d:'الرسم اللي طلع منه قرار دقة الكاميرا'}
  ],
  links:[
    {label:'Raspberry Pi Imager', url:'https://www.raspberrypi.com/software/', note:'حرق النظام وفتح SSH من الإعدادات'},
    {label:'Raspberry Pi OS', url:'https://www.raspberrypi.com/software/operating-systems/', note:'64-bit هو اللي عليه المكتبات'},
    {label:'Picamera2', url:'https://github.com/raspberrypi/picamera2', note:'مكتبة كاميرا الراسبيري المستخدمة في camera.py'},
    {label:'MediaPipe على PyPI', url:'https://pypi.org/project/mediapipe/', note:'0.10.18 — لو رفض على ARM ده أول مكان تبحث فيه'},
    {label:'توثيق systemd service', url:'https://www.freedesktop.org/software/systemd/man/systemd.service.html', note:'شرح Restart و After و ExecStart'}
  ],
  probs:[
    {q:'الراسبيري بيسخن وبيهبد', a:'مروحة 30 مللي وهيت سينك، وتشوف vcgencmd measure_temp: لو فوق 80 درجة فيه throttle. والحرارة جوه العربية أعلى من الأوضة.'},
    {q:'mediapipe مش عايز يتسطب على ARM', a:'نسخة البايثون أو نسخة المكتبة مش متوافقة. تجرب النسخة المحددة 0.10.18، ولو رفضت يبقى البديل OpenCV بموديل تاني، والكود مفصول فالتغيير في ملف واحد.'},
    {q:'الكاميرا مش ظاهرة', a:'الشريط متعكس أو مش مقفول صح، وتتأكد إن الكاميرا مفعلة من raspi-config.'},
    {q:'الكارت بيتلف أو الجهاز بيعيد التشغيل', a:'تغذية ضعيفة. محول 5 فولت 3 أمبير، وكابل قصير سميك.'},
    {q:'السيريال مش شغال', a:'اليوزر مش في مجموعة dialout، أو البورت غلط. تضيفه للمجموعة وتعيد الدخول.'},
    {q:'البرنامج بيقف لوحده بعد فترة', a:'drowsy.service بيعيد التشغيل تلقائي، وتسجل آخر سطور اللوج عشان تعرف السبب.'}
  ],
  coords:[
    {name:'شمس', id:'hanan', what:'ملفات الكود نفسها والعتبات، وهو اللي بينقل شغلها على الراسبيري.'},
    {name:'نوران', id:'nouran', what:'بروتوكول UART والفاصل الزمني والتايم أوت لو الـ Pi سكت.'},
    {name:'يوسف هاني', id:'youssef', what:'حامل الكاميرا ومقاساته على الشاسيه.'},
    {name:'شيماء', id:'shaimaa', what:'حالة السواق اللي بتتعرض على الشاشة.'},
    {name:'شاهندة', id:'shahenda', what:'تغذية 5 فولت للراسبيري من محولات العربية.'}
  ]
},

/* ============================ 3 · شيماء ============================ */
{
  id:'shaimaa', name:'شيماء', full:'شيماء رأفت صادق · فريق التابلوه',
  teamLabel:'فريق التابلوه', color:'#C9A2FF', roleShort:'الشاشة والواجهة',
  one:`الشاشة اللي السواق بيشوفها: السرعة والبطارية وحالة السواق. وأول ما الحالة تبقى نعسان، الشاشة تولع أحمر في نفس لحظة البازر والاهتزاز.`,
  status:`التصميم والكود جاهزين ومختبرين على المحاكي (22 اختبار نجحوا). الفاضل الشاشة الحقيقية والتركيب على العربية والتجربة في الشمس.`,
  nums:[
    {v:'30.7 مللي', l:'رسم الشاشة كامل'},
    {v:'3.64 مللي', l:'تحديث المناطق المتغيرة = أسرع 8 مرات'},
    {v:'10 مرة/ث', l:'معدل التحديث'},
    {v:'22 اختبار', l:'كلهم نجحوا'},
    {v:'1,230 ج', l:'مقايسة الشاشة والتابلوه'}
  ],
  warn:`الشاشة نفسها لسه ما وصلتش. الشغل كله اتجرب على المحاكي، وأول تجربة حقيقية هتكون على الشاشة اللي هتيجي.`,
  theory:[
    {h:'الشاشة كخط أنابيب بيانات',
     p:[`شاشة ILI9341 مقاس 240×320 بكسل، ولون 16 بت لكل بكسل. يعني الإطار الكامل 240 × 320 × 2 بايت = 153,600 بايت. على SPI بسرعة 40 ميجاهرتز، الرقم ده لوحده بياخد 30.7 مللي ثانية.`,
        `ده مش تفصيلة تقنية: معناه إن مسح الشاشة كلها ولو 10 مرات في الثانية بياخد 307 مللي من كل ثانية، يعني المعالج مشغول بالرسم ومش فاضي يقرا الحساسات ولا يستقبل من الراسبيري. عشان كده الرسم الجزئي مش تحسين، ده شرط للشغل.`],
     eq:[`bits  = 240 * 320 * 16 = 1,228,800 bit`,
         `t     = 1,228,800 / 40,000,000 = 30.7 ms   # إطار كامل على SPI 40MHz`,
         `10 Hz full redraw = 307 ms/s  →  المعالج شبه مشغول`],
     note:`لو الشاشة اتوصلت على SPI أبطأ (زي 20 ميجا)، الرقم بيبقى 61 مللي، والاهتزاز بيبقى واضح. ده أول حاجة تتأكد منها في التوصيل.`},
    {h:'التحديث الجزئي: 3.64 مللي بدل 30.7',
     p:[`الفكرة إن الشاشة بتتقسم مناطق، وكل منطقة ليها قيمتها الحالية. في كل دورة بنقارن القيمة الجديدة بالقديمة، وبنرسم بس اللي اتغير.`,
        `السرعة بتقرا مثلاً 32.4 وبعدها 32.6: الخانتين الأوليين زي ما هما، فبنرسم مكان الرقم بس. النتيجة 3.64 مللي، يعني أسرع 8 مرات، والدورة الكاملة 10 مرات في الثانية بتبقى مريحة للمعالج.`],
     eq:[`for zone in zones:
    if zone.value != zone.last:
        draw(zone)          # مساحة صغيرة فقط
        zone.last = zone.value`,
         `30.7 / 3.64 ≈ 8.4x`]},
    {h:'تخطيط الشاشة: كل بكسل محسوب',
     p:[`التخطيط مش زوق، ده جدول. كل عنصر ليه مكان ومقاس، والمسافات محسوبة عشان الرقم الكبير يبان من نظرة واحدة والسواق مش بيتفرج على الشاشة كتير.`],
     table:{head:['المنطقة','المكان (X,Y)','المقاس','المحتوى'],
       rows:[['السرعة','20, 40','200×80','رقم كبير + وحدة km/h'],
             ['اتجاه الحركة','20, 130','200×30','F / R / N'],
             ['شريط البطارية','20, 175','200×26','إطار + تعبئة + نسبة'],
             ['جهد البطارية','20, 212','200×26','48.6 V'],
             ['حالة السواق','20, 250','200×50','OK / CALIB / DROWSY / NOFACE'],
             ['تنبيه WAKE UP','0, 0','240×320','شاشة حمرا كاملة']]},
     note:`الرقم الكبير فوق لأن السواق بيبص نص ثانية. الحالة تحت لأنها أقل تكراراً بس أخطر، فبتاخد مساحة أكبر ولون.`},
    {h:'الألوان: دلالة واحدة لكل لون',
     p:[`كل حالة ليها لون ثابت في كل الشاشة: <b>أخضر</b> OK، <b>أصفر</b> CALIB، <b>أحمر</b> DROWSY، <b>رمادي</b> NOFACE. ومفيش لون بيتستخدم لدلالتين.`,
        `ومهم: اللون لوحده مش كفاية، لأن فيه ناس مش بتفرق بين الأحمر والأخضر. عشان كده كل حالة معاها كلمة مكتوبة.`],
     table:{head:['الحالة','اللون','الكلمة على الشاشة'],
       rows:[['OK','أخضر #00C853','OK'],
             ['CALIB','أصفر #FFB300','CALIB'],
             ['DROWSY','أحمر #D50000','WAKE UP'],
             ['NOFACE','رمادي #78909C','NO FACE']]}},
    {h:'الشمس: العدو الحقيقي للشاشة',
     p:[`شاشة TFT عادية سطوعها 200 – 300 nits. في شمس مصر المباشرة، عشان تقرا محتاج 800 – 1000 nits. مفيش حل برمجي للمشكلة دي.`,
        `الحلول بالترتيب: <b>غطاء ظل (hood)</b> حوالي 3 – 5 سم حواف، وتقليل الانعكاس بفيلم مات، وتباين أعلى في الألوان (خلفية سودة ونص فاتح)، وتجربة في الشمس الحقيقية قبل ما نقول إنها شغالة.`],
     note:`لو الشاشة ما اتقريتش في الشمس، كل الشغل التاني عليها بيبقى بلا قيمة. جرّبها في نص النهار مش في الورشة.`},
    {h:'بروتوكول البيانات من نوران',
     p:[`البيانات بتيجي سطر واحد منظم، والكود بيفككه. أي سطر مش مفهوم بيتم تجاهله، وأي قيمة قديمة أكتر من ثانية بتتحول لـ "--" عشان ما نعرضش رقم واقف كأنه حقيقي.`],
     eq:[`S:32.4,D:F,B:76,V:49.2,I:12.3,A:OK`,
         `S سرعة · D اتجاه · B نسبة شحن · V جهد · I تيار · A حالة السواق`],
     note:`اتفقوا على الترتيب ده قبل ما أي حد يكتب سطر زيادة. أي حقل جديد يتضاف في الآخر مش في النص.`},
    {h:'تزامن WAKE UP مع البازر والاهتزاز',
     p:[`الإنذار مش 3 حاجات منفصلة، ده حدث واحد. الراسبيري بيبعت DROWSY، والـ ESP32 بيشغل البازر والموتور ويرسم الشاشة في نفس الدورة — مش بعدها.`,
        `الفرق بين التزامن والتأخير هنا بسيط في الكود: الرسم بيحصل في نفس اللحظة اللي البازر بيشتغل فيها، مش في لوب تانية.`],
     eq:[`if (state == DROWSY) {`,
         `    buzzerOn();  vibrationOn();  drawWakeUp();   // نفس اللحظة`,
         `}`]},
    {h:'اللي لسه ناقص',
     p:[`الكود جاهز على المحاكي. اللي ناقص شاشة حقيقية وتجربة في الشمس واهتزاز.`],
     ul:[`تشغيل مثال graphicstest أول ما الشاشة توصل — ده بيثبت إن التوصيل سليم قبل أي كود بتاعنا.`,
         `قياس زمن الرسم الحقيقي على الشاشة (micros) ومقارنته بـ 30.7 / 3.64.`,
         `تجربة في الشمس + غطاء ظل، وصورة قبل وبعد.`,
         `تأكيد إن WAKE UP بيظهر في نفس لحظة البازر — فيديو بطيء يثبتها.`]}
  ],
  tasks:[
    {t:`تختار الشاشة وترسم الواجهة`, d:`شاشة ILI9341 مقاس 240×320، وترسم على فيجما فريم بنفس المقاس وتحدد مكان كل عنصر X و Y ومقاسه قبل أي كود.`, out:`فريم فيجما بالمقاسات`},
    {t:`تنزل المكتبتين`, d:`من Library Manager: Adafruit GFX Library و Adafruit ILI9341. وتشغل مثال graphicstest الأول عشان تتأكد إن الشاشة والتوصيل سليمين.`, out:`graphicstest شغال`},
    {t:`تكتب دوال الرسم لوحدها`, d:`drawSpeed و drawDirection و drawBatteryBar و drawPackVoltage و drawDriverState، وكل واحدة تاخد قيمة وتترسم في مكانها. الأول بقيم تجريبية من غير حساسات.`, out:`كل دالة بتترسم لوحدها`},
    {t:`تجرب الحالات الأربعة`, d:`OK و CALIB و DROWSY و NOFACE على Wokwi، وتظبط الألوان: النعاس أحمر واضح والنايم أقوى.`, out:`4 حالات بأربع ألوان وكلمات`},
    {t:`تحدّث المناطق المتغيرة بس`, d:`مش بتمسح الشاشة كلها كل مرة. بترسم العنصر اللي رقمه اتغير بس، وده اللي بيخلي التحديث 8 مرات أسرع.`, out:`زمن الدورة أقل من 5 مللي`},
    {t:`تستقبل بيانات نوران الحقيقية`, d:`السرعة والاتجاه والجهد والتيار ونسبة الشحن، وتتفق معاها على شكل البيانات بالظبط في أسبوع 5 لـ 6.`, out:`سطر البيانات متفق عليه ومكتوب`},
    {t:`تظبط WAKE UP مع بهاء وشمس`, d:`تنبيه النعاس بيظهر على الشاشة في نفس لحظة البازر والاهتزاز، مش بعدهم.`, out:`فيديو يثبت التزامن`},
    {t:`تركب وتختبر في الشمس`, d:`تركب الشاشة على القاعدة اللي يوسف عملها، وتجربها في الشمس وفي الاهتزاز، وتركب غطاء ظل عشان الانعكاس.`, out:`صورة في الشمس + قراءة واضحة`}
  ],
  code:[
    {file:'yaqiz_dashboard.ino', note:`الجزء بتاعك من الملف المشترك: الشاشة والرسم والتحديث الجزئي. جزء نوران في نفس الملف تحت.`,
     code:`// yaqiz_dashboard.ino - جزء شيماء: الشاشة
// الشاشة: ILI9341 240x320 على SPI
#include <SPI.h>
#include <Adafruit_GFX.h>
#include <Adafruit_ILI9341.h>

#define TFT_CS   5
#define TFT_DC   4
#define TFT_RST  2

Adafruit_ILI9341 tft = Adafruit_ILI9341(TFT_CS, TFT_DC, TFT_RST);

// ألوان الحالات - دلالة واحدة لكل لون
#define C_OK      0x0620   // أخضر
#define C_CALIB   0xFD20   // أصفر
#define C_DROWSY  0xD000   // أحمر
#define C_NOFACE  0x7BEF   // رمادي
#define C_BG      0x0000
#define C_TEXT    0xFFFF
#define C_DIM     0x8410

// آخر قيمة مرسومة لكل منطقة - عشان الرسم الجزئي
struct Zone {
  float value;
  bool  valid;
};

Zone zSpeed = {-1, false};
Zone zBatt  = {-1, false};
Zone zVolt  = {-1, false};
int  zState = -1;
int  zDir   = -1;

void drawStatic() {
  tft.fillScreen(C_BG);
  tft.setTextColor(C_DIM);
  tft.setTextSize(1);
  tft.setCursor(20, 30);  tft.print("SPEED");
  tft.setCursor(20, 205); tft.print("BATTERY");
  tft.setTextColor(C_TEXT);
}

void drawSpeed(float kmh) {
  if (zSpeed.valid && fabs(kmh - zSpeed.value) < 0.05) return;
  zSpeed.value = kmh; zSpeed.valid = true;

  // نمسح منطقة الرقم بس
  tft.fillRect(20, 42, 200, 62, C_BG);
  tft.setTextColor(C_TEXT);
  tft.setTextSize(6);
  tft.setCursor(20, 46);
  tft.print((int)round(kmh));
  tft.setTextSize(2);
  tft.setCursor(150, 78);
  tft.print("km/h");
}

void drawDirection(char d) {
  if (zDir == d) return;
  zDir = d;
  tft.fillRect(20, 128, 200, 30, C_BG);
  tft.setTextSize(2);
  tft.setTextColor(C_TEXT);
  tft.setCursor(20, 132);
  tft.print(d == 'F' ? "DRIVE" : d == 'R' ? "REVERSE" : "NEUTRAL");
}

void drawBatteryBar(float pct) {
  if (pct < 0) pct = 0;
  if (pct > 100) pct = 100;
  if (zBatt.valid && fabs(pct - zBatt.value) < 1.0) return;
  zBatt.value = pct; zBatt.valid = true;

  int w = (int)(196 * pct / 100.0);
  uint16_t col = pct > 50 ? C_OK : pct > 20 ? C_CALIB : C_DROWSY;

  tft.drawRect(20, 172, 200, 26, C_TEXT);
  tft.fillRect(21, 173, 198, 24, C_BG);
  tft.fillRect(21, 173, w, 24, col);

  tft.fillRect(150, 205, 70, 18, C_BG);
  tft.setTextSize(1);
  tft.setTextColor(C_TEXT);
  tft.setCursor(150, 208);
  tft.print((int)pct);
  tft.print("%");
}

void drawPackVoltage(float volts) {
  if (zVolt.valid && fabs(volts - zVolt.value) < 0.05) return;
  zVolt.value = volts; zVolt.valid = true;

  tft.fillRect(20, 205, 120, 18, C_BG);
  tft.setTextSize(1);
  tft.setTextColor(C_TEXT);
  tft.setCursor(20, 208);
  tft.print(volts, 1);
  tft.print(" V");
}

void drawDriverState(uint8_t s) {
  if (zState == (int)s) return;
  zState = (int)s;

  tft.fillRect(0, 240, 240, 80, C_BG);
  uint16_t col = s == 0 ? C_OK : s == 1 ? C_CALIB : s == 2 ? C_DROWSY : C_NOFACE;
  tft.setTextSize(3);
  tft.setTextColor(col);
  tft.setCursor(20, 262);
  tft.print(s == 0 ? "OK" : s == 1 ? "CALIB" : s == 2 ? "WAKE UP" : "NO FACE");

  if (s == 2) {                      // شاشة النعاس الكاملة
    tft.fillScreen(C_DROWSY);
    tft.setTextColor(C_TEXT);
    tft.setTextSize(4);
    tft.setCursor(30, 140);
    tft.print("WAKE UP");
    zSpeed.valid = false; zBatt.valid = false;
    zVolt.valid = false;  zDir = -1; zState = -1;
  }
}

// بينادي عليها من اللوب بعد كل قراءة
void drawAll(float kmh, char dir, float pct, float volts, uint8_t state) {
  if (state == 2) { drawDriverState(2); return; }
  drawSpeed(kmh);
  drawDirection(dir);
  drawBatteryBar(pct);
  drawPackVoltage(volts);
  drawDriverState(state);
}
`}
  ],
  files:[
    {n:'shaimaa-dashboard.pdf', d:'تقرير لوحة القيادة · 8 صفحات'},
    {n:'كود لوحة القيادة', d:'ملف واحد جاهز يتحط في Arduino IDE'},
    {n:'شكل الشاشة', d:'صورة من تشغيل الكود نفسه مش رسم'},
    {n:'مقايسة شيماء', d:'1,230 جنيه'}
  ],
  links:[
    {label:'Arduino IDE', url:'https://www.arduino.cc/en/software', note:'محتاجة core الـ ESP32 من Board Manager'},
    {label:'مكتبة Adafruit GFX', url:'https://github.com/adafruit/Adafruit-GFX-Library', note:'الرسم الأساسي'},
    {label:'مكتبة Adafruit ILI9341', url:'https://github.com/adafruit/Adafruit_ILI9341', note:'تعريف الشاشة'},
    {label:'Wokwi — محاكي ESP32', url:'https://wokwi.com/', note:'تجربي الشاشة قبل ما توصل'},
    {label:'داتاشيت ILI9341', url:'https://cdn-shop.adafruit.com/datasheets/ILI9341.pdf', note:'التوصيل وتوقيتات SPI'}
  ],
  probs:[
    {q:'الشاشة سودا أو بيضا', a:'توصيل SPI غلط أو تغذية ضعيفة. تراجع CS و DC و RST، وتتأكد من التغذية، والكابلات تبقى قصيرة.'},
    {q:'الكلام العربي طالع رموز', a:'مكتبة Adafruit مفيهاش خط عربي. الكلمات على الشاشة بالإنجليزي: SPEED و BATTERY و WAKE UP. العربي محتاج خط مخصص أو صور، وده مرحلة تانية مش دلوقتي.'},
    {q:'الشاشة بترفرف', a:'بتمسح الشاشة كلها كل مرة. ترسم المناطق اللي اتغيرت بس.'},
    {q:'الأرقام بتتأخر', a:'التحديث بطيء. تنزل معدل التحديث لـ 10 مرات في الثانية وتخلي الرسم الجزئي هو الأساس.'},
    {q:'اللمس مش مظبوط', a:'لو الشاشة touch، محتاجة معايرة. لو مش مستخدمة، تتعطل خالص وتوفر وقت.'},
    {q:'الشكل مش باين في الشمس', a:'غطاء ظل وتباين أعلى في الألوان. تجرب في الشمس الحقيقية مش في الأوضة.'}
  ],
  coords:[
    {name:'نوران', id:'nouran', what:'شكل البيانات اللي جاية من الحساسات والإنذار، والكود في نفس ملف yaqiz_dashboard.ino.'},
    {name:'شمس', id:'hanan', what:'حالة السواق وتنبيه WAKE UP في نفس لحظة الإنذار.'},
    {name:'بهاء', id:'bahaa', what:'مسار الحالة من الراسبيري للـ ESP32 والتايم أوت.'},
    {name:'يوسف هاني', id:'youssef', what:'قاعدة الشاشة ومقاساتها على الشاسيه.'},
    {name:'شاهندة', id:'shahenda', what:'تغذية 5 فولت للشاشة من محولات العربية.'}
  ]
},

/* ============================ 4 · نوران ============================ */
{
  id:'nouran', name:'نوران', full:'نوران حسن السيد · فريق التابلوه',
  teamLabel:'فريق التابلوه', color:'#C9A2FF', roleShort:'الحساسات والمتحكم والإنذار',
  one:`هي اللي بتحوّل العربية لأرقام: سرعة من العجلة، جهد وتيار من البطارية، ونسبة شحن. وهي كمان اللي بتخلي البازر وموتور الكرسي يشتغلوا في اللحظة الصح.`,
  status:`الكود وماكينة الحالات وجدول الأطراف جاهزين ومختبرين (17 اختبار). الفاضل القطع الحقيقية والمعايرة على العربية.`,
  nums:[
    {v:'4.47%', l:'خطأ قياس السرعة'},
    {v:'1.2 ث', l:'إنذار نعسان'},
    {v:'0.6 ث', l:'إنذار نايم'},
    {v:'17 اختبار', l:'كلهم نجحوا'},
    {v:'722 ج', l:'مقايسة الحساسات والإنذار'}
  ],
  warn:`القياسات دي من المحاكي والـ Breadboard. المعايرة الحقيقية بتحصل على العربية بالبطارية الحقيقية.`,
  theory:[
    {h:'قياس السرعة: من نبضة لكم/ساعة',
     p:[`حساس Hall A3144 بيرجع نبضة كل ما مغناطيس يعدي قدامه. لو حطينا 10 مغناطيسات على العجلة، كل لفة = 10 نبضات.`,
        `المسافة في اللفة = محيط العجلة = π × 0.406 = 1.275 متر. فالسرعة = (عدد النبضات / الزمن) × (المحيط / 10).`,
        `المشكلة مش المعادلة، المشكلة إنك بتعد نبضات في نافذة زمنية. النافذة أقصر = استجابة أسرع وخطأ أكبر.`],
     eq:[`v [m/s] = (N / t) * (pi * D / P)`,
         `v [km/h] = v [m/s] * 3.6`,
         `D = 0.406 m (عجلة 400-8) · P = 10 مغناطيسات`,
         `خطأ التكميم = 1 / (2 * N)`,
         `N = 11 نبضة في النافذة  →  خطأ = 4.5%  ≈  الرقم المقاس 4.47%`],
     note:`على 45 كم/س العجلة بتلف 597 لفة/دقيقة يعني 99 نبضة/ثانية. نافذة 110 مللي بتدي 11 نبضة، وده التوازن بين السرعة والدقة.`},
    {h:'INA226: الجهد والتيار من غير ما تحرق حاجة',
     p:[`INA226 بيقيس فرق جهد صغير على مقاومة شنت، وبيقيس جهد الدخل، وبيحسب التيار والقدرة جوه الشريحة. 16 بت، وبيتكلم I2C فمحتاج سلكين بس.`,
        `<b>الخطر الأول</b>: أقصى جهد على طرف VBUS هو 36 فولت. البطارية 48. لو وصلت مباشرة الشريحة بتتحرق في أقل من ثانية. لازم مقسم جهد.`,
        `مقسم 15 كيلو فوق و 10 كيلو تحت بيخلي 48 فولت تبقى 19.2 فولت على الطرف. البرنامج بيرجع يضرب في 2.5 عشان يعرض الجهد الحقيقي.`],
     eq:[`V_bus_max = 36 V   (حد الشريحة)   |   V_pack = 48 V`,
         `V_meas = 48 * 10k / (15k + 10k) = 19.2 V`,
         `scale  = (15k + 10k) / 10k = 2.5`,
         `I = V_shunt / R_shunt    R_shunt = 75mV / 100A = 0.75 mOhm`,
         `دقة التيار = 2.5 uV / 0.75 mOhm ≈ 3.3 mA`],
     note:`المقسم يتركب ويتقاس بالأفوميتر <b>قبل</b> ما الشريحة تتوصل. ده أشهر حرق في المشروع ده.`},
    {h:'نسبة الشحن: من الجهد ولا من التيار',
     p:[`الطريقة البسيطة: جهد البطارية وقت الراحة بيدل على نسبة الشحن. أربع بطاريات 12 فولت على التوالي، فالجهد الكلي 4 × جهد البطارية الواحدة.`,
        `الطريقة الأدق: عدّ الكولوم — تجمع التيار على الزمن وتحسب اللي اتصرف. الأدق بس محتاجة معايرة سعة حقيقية، وبتنحرف مع العمر.`,
        `القرار العملي: جدول الجهد هو الأساس دلوقتي، وعدّ الكولوم يتحسن بعد اختبار التفريغ الحقيقي مع محمود أبو السعود.`],
     table:{head:['جهد البطارية الواحدة','النسبة','الجهد الكلي (×4)'],
       rows:[['12.7 V','100%','50.8 V'],
             ['12.4 V','75%','49.6 V'],
             ['12.2 V','50%','48.8 V'],
             ['12.0 V','25%','48.0 V'],
             ['11.8 V','0%','47.2 V']]},
     note:`القراءة لازم تكون والعربية واقفة أو التيار صغير. لو قريت والنظام بيسحب 30 أمبير، الجهد بيهبط والنسبة بتطلع غلط.`},
    {h:'ماكينة الحالات والإنذار',
     p:[`أربع حالات بتيجي من الراسبيري على السيريال، وكل حالة ليها فعل. والأهم: <b>لو الراسبيري سكت، الإنذار يفضل شغال</b>. السكوت نفسه خطر، ومينفعش النظام يبقى آمن لما الجزء اللي بيقرر يموت.`],
     table:{head:['الحالة','البازر','موتور الكرسي','الشاشة'],
       rows:[['OK','مقفول','مقفول','أخضر'],
             ['CALIB','مقفول','مقفول','أصفر'],
             ['DROWSY','شغال متقطع','شغال 3 ث ويفصل ثانية','أحمر WAKE UP'],
             ['NOFACE','صفير قصير كل 5 ث','مقفول','رمادي NO FACE'],
             ['مفيش رسالة 2 ث','شغال','شغال','آخر حالة معروفة']]}},
    {h:'تشغيل البازر والموتور بأمان',
     p:[`الموتور الصغير بيسحب تيار أكبر من اللي بورد الـ ESP32 يستحمله، فبيتشغل بـ MOSFET على الجانب الأرضي، ومعاه دايود flyback عشان الجهد المرتد ما يضربش الترانزستور.`,
        `والبازر بياخد PWM مش تشغيل/إفصال، عشان الصوت ما يبقاش مزعج بزيادة ويشد الانتباه من غير ما يضايق.`],
     eq:[`GPIO25 → gate MOSFET → motor(-) · motor(+) → +5V`,
         `1N4007 بالعكس على طرفي الموتور`,
         `GPIO26 → buzzer (PWM 2 kHz)`,
         `soft start: analogWrite من 0 لـ 180 في 300 ms`]},
    {h:'قطع الطاقة الاختياري — اقراه مرتين',
     p:[`فيه ميزة اختيارية: الـ ESP32 يقدر يقطع قدرة الموتور من GPIO27 عن طريق optocoupler على مدخل قطع الفرامل في الكنترولر.`,
        `<b>ممنوع</b> توصيل 3.3 فولت من الـ ESP32 على دايرة الدواسة مباشرة. العزل بالـ optocoupler مش رفاهية. والميزة دي متتفعلش غير بعد التجربة والعجلات مرفوعة.`],
     note:`ENABLE_CUT = false في الكود افتراضيًا. متفعلوهاش قبل ما شاهندة تراجع المخطط.`},
    {h:'جدول الأطراف',
     p:[`الجدول ده هو العقد بينك وبين شيماء وبهاء. أي تغيير فيه يتقال للكل قبل التنفيذ.`],
     table:{head:['الطرف','الوظيفة','ملاحظة'],
       rows:[['GPIO21 / 22','I2C للـ INA226','مقاومات pull-up موجودة على الموديول'],
             ['GPIO32','Hall (سرعة)','مقاومة 10 كيلو لـ 3.3V'],
             ['GPIO16 / 17','UART2 من الراسبيري','أرضي مشترك إلزامي'],
             ['GPIO25','موتور الاهتزاز','عن طريق MOSFET + دايود'],
             ['GPIO26','البازر','PWM'],
             ['GPIO27','قطع الطاقة (اختياري)','optocoupler فقط']]}},
    {h:'اللي لسه ناقص',
     p:[`الكود مكتوب ومختبر على المحاكي. اللي ناقص قطع حقيقية ومعايرة.`],
     ul:[`معايرة السرعة: 10 نبضات/لفة، ومقارنة بالـ GPS على 3 سرعات.`,
         `معايرة الجهد والتيار مقابل الأفوميتر على حمل معروف (لمبة).`,
         `اختبار التفريغ الحقيقي مع محمود أبو السعود لتحديث جدول النسبة.`,
         `تجربة التايم أوت: تفصل سلك الراسبيري وتشوف الإنذار بيفضل شغال.`]}
  ],
  tasks:[
    {t:`تختار المتحكم وطريقة القياس`, d:`ESP32 هو المتحكم (مش أردوينو)، والسرعة من حساس Hall على العجلة، والبطارية من INA226 على I2C.`, out:`قرار مكتوب في التقرير`},
    {t:`تقرا الجهد والتيار على Breadboard`, d:`INA226 على GPIO21 و 22، والسرعة من Hall على GPIO32، والبازر والاهتزاز من GPIO25 و 26. تقرا وتشوف الأرقام معقولة.`, out:`أرقام بتتحرك مع الحمل`},
    {t:`تعمل مقسم الجهد قبل أي حاجة`, d:`البطارية 48 فولت والـ INA226 أقصى جهد ليه 36. مقسم 15 كيلو و 10 كيلو على VBUS لازم يتركب قبل التشغيل وإلا الشريحة بتتحرق.`, out:`19.2 فولت مقاسة بالأفوميتر`},
    {t:`تكلم الراسبيري على UART`, d:`UART2 على GPIO16 و 17 بأرضي مشترك. وقبل الـ Pi الحقيقي تبعت الرسائل من محول USB-TTL وتتأكد إن الإنذار والشاشة بيتغيروا.`, out:`4 رسائل بتوصل صح`},
    {t:`تكتب ماكينة الحالات`, d:`DROWSY و NOFACE بيشغلوا البازر والاهتزاز، وOK بيسكتهم بعد تأخير بسيط. ولو الـ Pi سكت، الإنذار يفضل شغال (تايم أوت) عشان السكوت نفسه خطر.`, out:`17 اختبار بيعدوا`},
    {t:`تعاير`, d:`10 نبضات لكل لفة عجلة، والجهد والتيار بمقارنة مع الأفوميتر على حمل معروف زي لمبة.`, out:`جدول معايرة بأرقام`},
    {t:`تحسب نسبة الشحن`, d:`من جدول جهد البطارية الواحدة وهي مرتاحة: 12.7 = 100%، 12.4 = 75%، 12.2 = 50%، 12.0 = 25%، 11.8 = 0%، مع تعويض التيار.`, out:`شريط البطارية بيتحرك منطقي`},
    {t:`تركب وتختبر على العربية`, d:`دقة السرعة ونسبة البطارية والإنذار بيشتغل عند DROWSY و NOFACE وبيسكت لما الحالة ترجع OK.`, out:`فيديو تجربة كاملة`}
  ],
  code:[
    {file:'yaqiz_sensors.ino', note:`الجزء بتاعك من الملف المشترك: الحساسات وماكينة الحالات والإنذار. جزء شيماء فوق في نفس الملف.`,
     code:`// yaqiz_dashboard.ino - جزء نوران: الحساسات والإنذار
#include <Wire.h>
#include <INA226_WE.h>

#define PIN_HALL     32
#define PIN_BUZZER   26
#define PIN_VIBRO    25
#define PIN_CUT      27

#define R_SERIES_K   15.0     // فوق
#define R_LOWER_K    10.0     // تحت
#define DIVIDER      2.5      // (15+10)/10
#define PULSES_PER_REV 10
#define WHEEL_D       0.406   // متر

INA226_WE ina(0x40);
volatile unsigned long pulses = 0;

// حالة السواق كما جاية من الراسبيري
enum Driver { D_OK = 0, D_CALIB = 1, D_DROWSY = 2, D_NOFACE = 3 };
Driver state = D_CALIB;
unsigned long lastMsgMs = 0;
unsigned long lastPulseMs = 0;
unsigned long lastSpeedMs = 0;
float speedKmh = 0;

const bool ENABLE_CUT = false;   // متتفعلش قبل مراجعة شاهندة

void IRAM_ATTR onPulse() { pulses++; }

void setup() {
  Serial.begin(115200);
  Serial2.begin(115200, SERIAL_8N1, 16, 17);   // من الراسبيري

  pinMode(PIN_HALL, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(PIN_HALL), onPulse, FALLING);
  pinMode(PIN_BUZZER, OUTPUT);
  pinMode(PIN_VIBRO, OUTPUT);
  pinMode(PIN_CUT, OUTPUT);
  digitalWrite(PIN_CUT, LOW);

  Wire.begin(21, 22);
  ina.init();
  ina.setResistorRange(0.00075, 100.0);   // شنت 75mV / 100A
  ina.setAverage(4);
  ina.setConversionTime(1100);            // 1.1 ms

  drawStatic();
}

// قراءة واحدة بتدي الجهد والتيار مع بعض
void readPower(float &packV, float &amps) {
  ina.startSingleMeasurement();
  packV = ina.getBusVoltage_V() * DIVIDER;   // × 2.5 بسبب المقسم
  amps  = ina.getCurrent_mA() / 1000.0;
}

void updateSpeed() {
  unsigned long now = millis();
  unsigned long dt = now - lastSpeedMs;
  if (dt < 110) return;                     // نافذة 110 مللي
  noInterrupts();
  unsigned long n = pulses;
  pulses = 0;
  interrupts();
  float revs = (float)n / PULSES_PER_REV;
  float dist = revs * PI * WHEEL_D;
  speedKmh = (dist / (dt / 1000.0)) * 3.6;
  lastSpeedMs = now;
}

float batteryPercent(float packV) {
  float cell = packV / 4.0;
  if (cell >= 12.7) return 100;
  if (cell >= 12.4) return 75 + (cell - 12.4) / 0.3 * 25;
  if (cell >= 12.2) return 50 + (cell - 12.2) / 0.2 * 25;
  if (cell >= 12.0) return 25 + (cell - 12.0) / 0.2 * 25;
  if (cell >= 11.8) return (cell - 11.8) / 0.2 * 25;
  return 0;
}

void readPi() {
  while (Serial2.available()) {
    String line = Serial2.readStringUntil('\\n');
    line.trim();
    if (line == "OK")           { state = D_OK;     lastMsgMs = millis(); }
    else if (line == "CALIB")   { state = D_CALIB;  lastMsgMs = millis(); }
    else if (line == "DROWSY")  { state = D_DROWSY; lastMsgMs = millis(); }
    else if (line == "NOFACE")  { state = D_NOFACE; lastMsgMs = millis(); }
  }
  // التايم أوت: لو الراسبيري سكت، منرجعش لـ OK
  if (lastMsgMs && millis() - lastMsgMs > 2000 && state == D_OK) {
    state = D_NOFACE;
  }
}

void alarmOn() {
  analogWrite(PIN_BUZZER, 128);
  for (int i = 0; i <= 180; i += 10) { analogWrite(PIN_VIBRO, i); delay(15); }
  if (ENABLE_CUT) digitalWrite(PIN_CUT, HIGH);
}

void alarmOff() {
  analogWrite(PIN_BUZZER, 0);
  analogWrite(PIN_VIBRO, 0);
  if (ENABLE_CUT) digitalWrite(PIN_CUT, LOW);
}

void loop() {
  readPi();
  updateSpeed();

  float packV, amps;
  readPower(packV, amps);
  float pct = batteryPercent(packV);

  if (state == D_DROWSY) {
    // نبض: 3 ث شغل وثانية راحة
    alarmOn();
    delay(3000);
    alarmOff();
    delay(1000);
  } else if (state == D_NOFACE) {
    alarmOff();
    analogWrite(PIN_BUZZER, 90);
    delay(120);
    analogWrite(PIN_BUZZER, 0);
  } else {
    alarmOff();
  }

  drawAll(speedKmh, 'F', pct, packV, (uint8_t)state);

  // سطر بيانات للشاشة/التسجيل
  Serial.print("S:");  Serial.print(speedKmh, 1);
  Serial.print(",B:"); Serial.print(pct, 0);
  Serial.print(",V:"); Serial.print(packV, 1);
  Serial.print(",I:"); Serial.print(amps, 2);
  Serial.print(",A:"); Serial.println((int)state);

  delay(20);
}
`}
  ],
  files:[
    {n:'nouran-sensors.pdf', d:'تقرير الحساسات والمتحكم والإنذار · 7 صفحات'},
    {n:'كود الحساسات والإنذار', d:'الكود كامل جاهز'},
    {n:'ماكينة الإنذار', d:'صورة للحالات والانتقالات بينها'},
    {n:'مقايسة نوران', d:'722 جنيه'}
  ],
  links:[
    {label:'داتاشيت INA226', url:'https://www.ti.com/lit/ds/symlink/ina226.pdf', note:'حد الجهد 36 فولت ودقة القياس'},
    {label:'مكتبة INA226_WE', url:'https://github.com/wollewald/INA226_WE', note:'المكتبة اللي كود ESP32 مكتوب عليها'},
    {label:'حساس Hall A3144', url:'https://www.alldatasheet.com/view.jsp?Searchword=A3144', note:'النبضة والمسافة من المغناطيس'},
    {label:'Arduino IDE', url:'https://www.arduino.cc/en/software', note:'مع core الـ ESP32'},
    {label:'Wokwi — محاكي ESP32', url:'https://wokwi.com/', note:'تجربة ماكينة الحالات قبل القطع'}
  ],
  probs:[
    {q:'السرعة صفر على طول', a:'pull-up ناقص أو المغناطيس بعيد. مقاومة 10 كيلو على 3.3 فولت، والمغناطيس على بعد 3 لـ 8 مللي من الحساس.'},
    {q:'التيار بيظهر بالسالب', a:'طرفي الشنت معكوسين. تبدلهم وخلاص.'},
    {q:'INA226 اتحرق أول ما وصّلته', a:'المقسم ما كانش مركب قبل 48 فولت. المقسم يتركب ويتقاس بالأفوميتر الأول، وبعدها الشريحة.'},
    {q:'INA219 بيسخن أو بيحرق', a:'موديول INA219 فيه مقاومة شنت داخلية R100، لازم تتشال قبل ما يتركب الشنت الخارجي.'},
    {q:'السرعة بتقفز أرقام', a:'ارتداد أو تشويش من الموتور. كابل مجدول أو مغطى، وتزوّد قيمة تجاهل الارتداد في الكود.'},
    {q:'الإنذار واقف شغال ومش بيسكت', a:'الـ Pi سكت أو الرسالة اتقطعت. التايم أوت بيمسك الحالة دي، وتراجع الأرضي المشترك والسيريال.'}
  ],
  coords:[
    {name:'شيماء', id:'shaimaa', what:'شكل البيانات اللي بتتعرض على الشاشة، والكود في نفس ملف yaqiz_dashboard.ino.'},
    {name:'شمس', id:'hanan', what:'رسائل UART: OK و CALIB و DROWSY و NOFACE، والفاصل الزمني بينهم.'},
    {name:'بهاء', id:'bahaa', what:'مسار السيريال من الراسبيري والأرضي المشترك.'},
    {name:'محمود أبو السعود', id:'abuelsaoud', what:'معايرة نسبة الشحن من نتايج اختبار التفريغ الحقيقي.'},
    {name:'شاهندة', id:'shahenda', what:'تغذية 5 فولت وقطع الطاقة من GPIO27، ومحدش يفعل ENABLE_CUT غير بعد التجربة والعجلات مرفوعة.'},
    {name:'يوسف هاني', id:'youssef', what:'قاعدة الحساسات ومكان حساس السرعة على العجلة.'}
  ]
},

/* ============================ 5 · شاهندة ============================ */
{
  id:'shahenda', name:'شاهندة', full:'شاهندة محمد صبحي · فريق الكهربا والقدرة',
  teamLabel:'فريق الكهربا والقدرة', color:'#7CCFB0', roleShort:'الموتور والكنترولر',
  one:`الحسابات اللي بتحدد العربية هتمشي بأي قدرة وبأي نسبة نقل، والمخطط اللي بيتوصل عليه، وجدول إعدادات الكنترولر، وخطوات أول تشغيل من غير ما يحترق حاجة.`,
  status:`الحسابات والمخطط وجدول إعدادات الكنترولر وبروتوكول أول تشغيل جاهزين. الفاضل القطع والتركيب والتجربة.`,
  nums:[
    {v:'2,940 لفة', l:'سرعة الموتور عند 45 كم/س'},
    {v:'6.37 نيوتن·م', l:'عزم الموتور عند 2,000 وات'},
    {v:'5 : 1', l:'12T/60T سلسلة #40'},
    {v:'1,445 وات', l:'القدرة على أرض مستوية عند 45'},
    {v:'80 أمبير · 16 مم²', l:'الفيوز الرئيسي ومقاس السلك'}
  ],
  theory:[
    {h:'من عربية على ورق لعربية بتتحرك',
     p:[`أي عربية بتتحرك بتقاوم بثلاث قوى: <b>مقاومة التدحرج</b> (الكاوتش بيعض في الأسفلت)، <b>مقاومة الهوا</b> (بتزيد مع مربع السرعة)، و<b>ميل الطريق</b> (وزن العربية على الميل). مجموعهم هو القوة اللي الموتور لازم يغلبها.`,
        `وبعدها القدرة = القوة × السرعة. وبنقسم على الكفاءة لأن السلسلة والكنترولر والموتور كل واحد فيهم بياخد جزء.`],
     eq:[`F_total = m*g*Crr  +  0.5*rho*Cd*A*v^2  +  m*g*sin(theta)`,
         `P_shaft = F_total * v`,
         `P_batt  = P_shaft / eta`],
     note:`كل رقم تحت محسوب بالمعادلة دي بنفس الأرقام اللي في ملف power_calc.py اللي معاك، فتقدر تعيد أي سطر بنفسك.`},
    {h:'الأرقام على 45 كم/س أرض مستوية',
     p:[`الكتلة 200 كجم (العربية + سواق 75)، معامل التدحرج 0.03، مساحة مقاومة 0.42، كفاءة 85%.`],
     table:{head:['المقاومة','القيمة','الحساب'],
       rows:[['التدحرج','58.9 N','200 × 9.81 × 0.03'],
             ['الهوا','39.4 N','0.5 × 1.2 × 0.42 × 12.5²'],
             ['الميل','0','أرض مستوية'],
             ['الإجمالي','98.2 N','—'],
             ['القدرة','1,445 W','98.2 × 12.5 ÷ 0.85'],
             ['تيار البطارية','30.1 A','1,445 ÷ 48']]},
     note:`الرقم 1,445 وات ده على السرعة القصوى المستمرة. الموتور 2,000 وات، يعني فيه هامش 38% للتسارع والرياح.`},
    {h:'على ميل 5%',
     p:[`الميل بيضيف قوة ثابتة: 200 × 9.81 × 0.05 = 98 نيوتن. يعني القوة بتتضاعف تقريبًا، والقدرة المطلوبة بتقفز لـ 2,887 وات، وبهامش 10% بتبقى 3,176 وات.`,
        `ده فوق قدرة الموتور المستمرة (2,000 وات). الحل مش موتور أكبر، الحل إن العربية على الميل تمشي أبطأ أو تاخد تبريد. الكنترولر بحد تيار 45 – 60 أمبير هو اللي بيحمي الموتور في الحالة دي.`],
     eq:[`F_slope = 200 * 9.81 * 0.05 = 98.1 N`,
         `F_total = 98.2 + 98.1 = 196.3 N`,
         `P = 196.3 * 12.5 / 0.85 = 2,887 W   (+10% = 3,176 W)`,
         `I = 2,887 / 48 = 60.2 A  →  66 A بالهامش`],
     note:`عشان كده الكنترولر 45 – 60 أمبير: 30 أمبير في المشي العادي، و66 في أقصى حالة. لو حطيت كنترولر 30 أمبير العربية هتقطع على أول ميل.`},
    {h:'العزم والسرعة: رقمين مش رقم واحد',
     p:[`القدرة لوحدها مش كفاية. نفس القدرة على سرعة عالية = عزم قليل، وعلى سرعة قليلة = عزم كبير. الموتور بيدي 2,000 وات عند 3,000 لفة، فالعزم:`,
        `والعزم ده هو اللي بيتضاعف في السلسلة بنسبة 5:1 عشان يبقى قوة دفع على العجلة.`],
     eq:[`T = P / omega = 2000 / (2*pi*3000/60) = 6.37 N.m`,
         `T_wheel = T_motor * ratio * eta_chain = 6.37 * 5 * 0.90 = 28.6 N.m`,
         `F_push  = T_wheel / r = 28.6 / 0.203 = 141 N`],
     note:`141 نيوتن دفع مستمر أكبر من 98 نيوتن المطلوبة، فالفرق بيبقى تسارع. لو الفرق ده صفر، العربية بتمشي بسرعة ثابتة ومش بتتسارع.`},
    {h:'نسبة النقل والسلسلة',
     p:[`سرعة العجلة عند 45 كم/س = 588 لفة/دقيقة. الموتور بيدي 3,000، فالنسبة المطلوبة 5.1:1. أقرب نسبة بسلسلة #40 هي 12 سن / 60 سن = 5:1 بالظبط.`,
        `قطر ترس 60 سن بحساب الخطوة (12.7 مللي) بيطلع 242.7 مللي، وده اللي بيحدد الخلوص الأرضي: أقل نقطة 82 مللي. لو الترس أكبر من كده هيحك في الأرض.`],
     eq:[`i = n_motor / n_wheel = 3000 / 588 = 5.10`,
         `12T / 60T = 5.00 : 1`,
         `D_pitch(60T) = pitch / sin(180/60) = 12.7 / 0.05234 = 242.7 mm`,
         `chain speed = omega_motor * r_12T = 314 * 0.0246 = 7.7 m/s   # آمن لـ #40`],
     note:`سرعة السلسلة 7.7 م/ث جوه الحد المسموح. لو النسبة اتغيرت لترس أصغر على الموتور، السرعة بتزيد وده اللي بيقصّر عمر السلسلة.`},
    {h:'الكابل والفيوز: مش اختياري',
     p:[`السلك الرفيع بيسخن وبيهبط جهد، والهبوط بيوصل للكنترولر كأن البطارية فاضية، فيقطع. الحساب بسيط:`,
        `الفيوز الرئيسي 80 أمبير أعلى من أقصى سحب (66) وأقل من تحمل السلك، وده التعريف الصح لأي فيوز.`],
     eq:[`R = rho * L / A = 0.0175 * 6 / 16 = 6.6 mOhm   # 6 م رايح جاي`,
         `V_drop = I * R = 66 * 0.0066 = 0.43 V   (0.9% من 48)`,
         `الفيوز: 80 A  >  66 A  أقصى سحب   و   <  تحمل 16 mm²`],
     note:`ممنوع تكبير الفيوز عشان ما يضربش. الفيوز بيضرب لأنه فيه قصر، والقصر مش بيختفي بفيوز أكبر.`},
    {h:'إعدادات الكنترولر: الترتيب مهم',
     p:[`الكنترولر بيتبني عليه أمان الموتور. القاعدة: <b>ابدأ من أقل حد تيار وازود بالتدريج</b>، مش العكس. أي زيادة بتتم بعد قياس حرارة الموتور والكابل.`],
     table:{head:['الإعداد','القيمة الابتدائية','الحد الأقصى'],
       rows:[['حد التيار (Battery Limit)','30 A','45 – 60 A'],
             ['حد تيار الطور','60 A','حسب بيانات الموتور'],
             ['نوع الدواسة','Hall 0.8 – 4.2 V','—'],
             ['عكس الحركة','مفعل بسرعة منخفضة','≤ 5 كم/س'],
             ['قطع الفرامل','مفعل','—'],
             ['بداية ناعمة','1.5 ث','2 ث']]},
     note:`جدول الإعدادات ده بيتكتب في التقرير بتاريخه، وأي تغيير بعده يتكتب معاه السبب.`},
    {h:'بروتوكول أول تشغيل',
     p:[`أول تشغيل هو أخطر لحظة في المشروع. الترتيب ده مش اقتراح: عجلات مرفوعة، فيوز صغير، ودواسة بالتدريج.`],
     ul:[`العجلات مرفوعة عن الأرض تمامًا والبطارية مش متوصلة.`,
         `تركيب فيوز 10 أمبير مؤقت بدل 80، وتوصيل الكنترولر لوحده من غير موتور.`,
         `تشغيل وقياس 5 فولت على الدواسة و 48 على دخل الكنترولر.`,
         `توصيل الموتور، ولفة قصيرة جدًا بالدواسة، ومراقبة الصوت والحرارة.`,
         `تكبير الفيوز للـ 80 بعد ما كل حاجة تبقى سليمة.`,
         `أي صوت غريب أو سخونية أو ريحة، تفصل فورًا وتراجع قبل ما تكمل.`]},
    {h:'خطة الاختبار اللي تتكتب في التقرير',
     p:[`الاختبارات دي هي اللي بتتحول لجدول في التقرير، وكل واحد ليه رقم متوقع من الحساب فوق.`],
     table:{head:['الاختبار','الرقم المتوقع','الأداة'],
       rows:[['السرعة القصوى بسواق 75 كجم','45 كم/س','GPS'],
             ['من 0 لـ 30 كم/س','6.7 ث','GPS / فيديو'],
             ['حرارة الموتور بعد 10 دقايق','أقل من 70°','ترمومتر ليزر'],
             ['حرارة الكنترولر','أقل من 60°','ترمومتر ليزر'],
             ['أقصى ميل يتسلقه','5% بسرعة منخفضة','ميل معروف']]},
     note:`كل رقم مقاس يتكتب جنبه الرقم المحسوب. الفرق بينهم هو اللي بيتشرح في التقرير، وهو أهم من الرقم نفسه.`},
    {h:'اللي لسه ناقص',
     p:[`الحسابات والمخطط جاهزين. اللي ناقص قطع وتركيب وقياس حقيقي.`],
     ul:[`مراجعة المخطط مع محمود أبو السعود قبل الشراء عشان الفيوزات والمحولات ما تتكررش.`,
         `تثبيت جدول الإعدادات على الكنترولر الحقيقي بالبرنامج بتاعه.`,
         `قياس التيار الحقيقي بالكلامب ميتر على 3 سرعات ومقارنته بالحساب.`,
         `تسجيل حرارة الموتور والكنترولر في أول 10 دقايق تشغيل.`]}
  ],
  tasks:[
    {t:`تحسب القدرة المطلوبة`, d:`power_calc.py: 1,445 وات على أرض مستوية و 2,887 على ميل 5%، والتيار 30 أمبير عادي و60 على الميل.`, out:`جدول قدرة بأرقام موثقة`},
    {t:`تحسب نسبة نقل الحركة مع فتحي`, d:`gear.py: من سرعة الموتور وقطر العجلة 406 مللي والسرعة المطلوبة. النتيجة 5:1 بسلسلة #40 وترس 12T على 60T، وده بيدي 45 كم/س عند 3,000 لفة.`, out:`نسبة 5:1 مكتوبة في التقرير`},
    {t:`تختار الموتور والكنترولر`, d:`BLDC 2,000 وات 48 فولت، وكنترولر 48 فولت بحد تيار 45 لـ 60 أمبير فيه عكس وقطع فرامل ومدخل دواسة.`, out:`موديلين ومصدر وسعر`},
    {t:`ترسم مخطط التوصيل`, d:`من البطاريات توالي ← فيوز ← قاطع طوارئ ← مفتاح ← كنترولر ← موتور، ومعاهم الدواسة والعكس وقطع الفرامل ومحولي 5 و 12 فولت.`, out:`مخطط A3 مقروء`},
    {t:`تحدد الكابلات والفيوزات`, d:`الفيوز الرئيسي 80 أمبير والسلك 16 مم²، وتتفق مع أبو السعود على تقسيم الفيوزات والمحولات عشان ما يتكررش نفس البند مرتين.`, out:`جدول كابلات وفيوزات`},
    {t:`تكتب جدول إعدادات الكنترولر`, d:`حد التيار يبدأ من الأقل ويزيد بالتدريج، مش العكس.`, out:`جدول إعدادات بتاريخه`},
    {t:`تكتب بروتوكول أول تشغيل`, d:`عجلات مرفوعة، فيوز 10 أمبير، والدواسة بالتدريج مع مراقبة الصوت والحرارة. أي صوت غريب أو سخونية، تقف.`, out:`ورقة خطوات أول تشغيل`},
    {t:`تجهز دايرة قطع الطاقة الاختيارية`, d:`optocoupler من GPIO27 لمدخل قطع الفرامل. ممنوع توصيل 3.3 فولت من الـ ESP32 على دايرة الدواسة مباشرة.`, out:`دايرة معزولة ومراجعة`},
    {t:`تكتب خطة الاختبار`, d:`السرعة القصوى بسواق 75 كجم، وزمن التسارع من صفر لـ 30، وحرارة الموتور والكنترولر بعد 10 دقايق، وأقصى ميل العربية بتسلقه.`, out:`جدول اختبار بفراغات للقياس`}
  ],
  code:[
    {file:'power_calc.py', note:`بيطلع نفس أرقام التقرير. غيّر أي ثابت وشوف الرقم بيتحرك فين.`,
     code:`# power_calc.py - القدرة المطلوبة لتحريك العربية
import math

MASS   = 200.0      # كجم (العربية + سواق 75)
G      = 9.81
CRR    = 0.03       # معامل مقاومة التدحرج (كاوتش صغير على أسفلت)
RHO    = 1.2        # كثافة الهوا
CDA    = 0.42       # Cd * A (عربية مكشوفة)
ETA    = 0.85       # كفاءة سلسلة + كنترولر + موتور
V      = 45 / 3.6   # 45 كم/س بالمتر/ثانية


def forces(v, grade=0.0):
    roll  = MASS * G * CRR
    drag  = 0.5 * RHO * CDA * v * v
    slope = MASS * G * grade
    return roll, drag, slope


def power(v, grade=0.0):
    roll, drag, slope = forces(v, grade)
    total = roll + drag + slope
    return total, total * v / ETA


def report(v, grade):
    f, p = power(v, grade)
    label = "مستوي" if grade == 0 else "ميل %.0f%%" % (grade * 100)
    print("%-12s F = %6.1f N   P = %7.1f W   (بهامش 10%%: %7.0f W)"
          % (label, f, p, p * 1.10))
    return p


if __name__ == "__main__":
    print("سرعة %.0f كم/س · كتلة %.0f كجم · eta %.2f" % (V * 3.6, MASS, ETA))
    p_flat = report(V, 0.0)
    p_5    = report(V, 0.05)
    print()
    print("تيار السحب على 48 فولت: %.1f A مستوي · %.1f A على الميل"
          % (p_flat / 48, p_5 / 48))
    print("مع هامش 10%% على الميل: %.0f A" % (p_5 * 1.10 / 48))
    print("العزم على سرعة الموتور 3000 لفة/د: %.2f N.m"
          % (2000 / (2 * math.pi * 3000 / 60)))
`},
    {file:'gear.py', note:`نسبة النقل، قطر الترس، الخلوص الأرضي، وسرعة السلسلة.`,
     code:`# gear.py - نسبة نقل الحركة والسلسلة
import math

WHEEL_D   = 0.406        # متر (عجلة 400-8)
V_KMH     = 45.0
MOTOR_RPM = 3000.0
CHAIN_PITCH = 12.7e-3    # سلسلة #40 بالمتر
T_MOTOR   = 2000 / (2 * math.pi * MOTOR_RPM / 60)   # عزم عند 2000 وات
ETA_CHAIN = 0.90

v = V_KMH / 3.6
r = WHEEL_D / 2
w_wheel = v / r                       # rad/s
rpm_wheel = w_wheel * 60 / (2 * math.pi)
ratio = MOTOR_RPM / rpm_wheel

print("سرعة العجلة عند %.0f كم/س = %.0f لفة/د" % (V_KMH, rpm_wheel))
print("النسبة المطلوبة = %.2f : 1" % ratio)
print()
for t_in, t_out in [(11, 55), (12, 60), (13, 65)]:
    print("%2dT / %2dT = %.2f : 1" % (t_in, t_out, t_out / t_in))
print()
TEETH = 60
d_pitch = CHAIN_PITCH / math.sin(math.pi / TEETH)
print("قطر ترس 60T (pitch) = %.1f mm" % (d_pitch * 1000))
print("قطر ترس 12T (pitch) = %.1f mm" % (CHAIN_PITCH / math.sin(math.pi / 12) * 1000))
print("الخلوص الأرضي لو الترس أقل نقطة = %.0f mm"
      % ((r - d_pitch / 2) * 1000))
print()
t_wheel = T_MOTOR * 5 * ETA_CHAIN
print("عزم العجلة = %.1f N.m  →  قوة دفع = %.0f N" % (t_wheel, t_wheel / r))
d_small = CHAIN_PITCH / math.sin(math.pi / 12)
print("سرعة السلسلة = %.2f م/ث" % (2 * math.pi * (d_small / 2) * MOTOR_RPM / 60))
`}
  ],
  files:[
    {n:'تقرير الموتور والكنترولر', d:'مع محولات التغذية'},
    {n:'رسم تخطيط القدرة A3', d:'المخطط وتوزيع المكونات وجدول الكابلات'},
    {n:'حسابات الموتور والكنترولر', d:'ملف إكسل بمعادلات حية'},
    {n:'مقايسة الموتور والكنترولر', d:'14,150 جنيه بعد ما اتشالت منها بنود أبو السعود'}
  ],
  links:[
    {label:'Python — تنزيل', url:'https://www.python.org/downloads/', note:'لتشغيل power_calc.py و gear.py'},
    {label:'Google Colab', url:'https://colab.research.google.com/', note:'لو مش عايزة تنصبي بايثون على الجهاز'},
    {label:'draw.io', url:'https://app.diagrams.net/', note:'رسم مخطط القدرة'},
    {label:'شرح BLDC وكنترولر', url:'https://en.wikipedia.org/wiki/Brushless_DC_electric_motor', note:'أساسيات الموتور اللي بتشرحيها في التقرير'}
  ],
  probs:[
    {q:'الكنترولر بيقطع عند السحب', a:'حد التيار واطي أو البطارية بتهبط في الجهد. ترفع الحد شوية شوية وتراقب هبوط الجهد.'},
    {q:'الموتور بيسخن بسرعة', a:'نسبة النقل أو حد التيار مش مناسبة للحمل. تراجع الحساب مع فتحي قبل ما ترفع الحد.'},
    {q:'الموتور بيلف في العكس', a:'تبدل سلكين من التلاتة فازات وخلاص.'},
    {q:'الدواسة مش بتعمل حاجة', a:'تراجع 5 فولت والإشارة والأرضي، وتتأكد إن قطع الفرامل مش مفعّل.'},
    {q:'الفيوز بيضرب', a:'فيه قصر في دايرة القدرة. تدور على القصر الأول، وممنوع تركيب فيوز أكبر من المخصص.'},
    {q:'صوت تكتكة في السلسلة', a:'شد السلسلة واتزان التروس. تراجع مع فتحي ومحمود أحمد.'}
  ],
  coords:[
    {name:'فتحي', id:'fathy', what:'نسبة نقل الحركة وقطع الفرامل ومكان البدال.'},
    {name:'محمود أبو السعود', id:'abuelsaoud', what:'الفيوزات والكابلات ومحولات التغذية عشان مفيش بند يتكرر.'},
    {name:'يوسف هاني', id:'youssef', what:'قواعد الموتور والكنترولر على الشاسيه.'},
    {name:'نوران', id:'nouran', what:'دايرة قطع الطاقة من GPIO27 والتغذية 5 فولت.'},
    {name:'محمود أحمد', id:'mahmoudahmed', what:'ترس العجلة على المحور الخلفي واتزان السلسلة.'}
  ]
},

/* ============================ 6 · محمود أبو السعود ============================ */
{
  id:'abuelsaoud', name:'محمود أبو السعود', full:'محمود أبو السعود عبدالغني · فريق الكهربا والقدرة',
  teamLabel:'فريق الكهربا والقدرة', color:'#7CCFB0', roleShort:'البطاريات والحماية',
  one:`السعة والمدى وصندوق البطاريات والفيوزات. كل حاجة في العربية بتتغذى من الشغل ده، ولو الحماية غلط، الخسارة عربية كاملة مش بطارية.`,
  status:`الحسابات وجدول الأحمال ومخطط التوصيل وبروتوكول التفريغ جاهزين. الفاضل البطاريات الحقيقية واختبار التفريغ.`,
  nums:[
    {v:'48 فولت · 38 أمبير ساعة', l:'4 بطاريات Gel 12 فولت على التوالي'},
    {v:'35.6 كم', l:'مدى تقديري على 45 كم/س'},
    {v:'61 كم', l:'مدى تقديري على 30 كم/س'},
    {v:'42 فولت', l:'أقل جهد مسموح — ممنوع النزول تحته'},
    {v:'18,100 ج', l:'مقايسة البطارية والحماية (البطاريات ~11,800)'}
  ],
  warn:`أرقام المدى دي تقديرات من الحساب، مش قياس. الرقم الحقيقي بيطلع من اختبار التفريغ على العربية.`,
  theory:[
    {h:'طاقة البطارية: الرقم اللي كل حاجة بتبدأ منه',
     p:[`أربع بطاريات 12 فولت 38 أمبير ساعة على التوالي = 48 فولت، والسعة بتفضل 38 أمبير ساعة (التوالي بيجمع الفولت مش الأمبير).`,
        `الطاقة = الفولت × الأمبير ساعة = 1,824 وات ساعة. وده <b>مش</b> المتاح: البطارية الجل مينفعش تتفضى كلها، والمعتاد 80% تفريغ.`],
     eq:[`E = 48 V * 38 Ah = 1,824 Wh`,
         `E_usable = 1,824 * 0.80 = 1,459 Wh`,
         `ممنوع النزول تحت 42 V  (10.5 V للبطارية الواحدة)`],
     note:`لو نزلت تحت 42 فولت مرة واحدة، البطارية بتتأثر وبتفقد سعة بشكل دائم. مش "هتزعل شوية"، ده تلف.`},
    {h:'المدى: من الطاقة للكيلومترات',
     p:[`المدى مش رقم في الكتالوج، ده حسبة: الطاقة المتاحة ÷ السحب بالوات = الزمن بالساعات، والزمن × السرعة = المسافة.`,
        `السحب نفسه بيتغير مع السرعة، لأن مقاومة الهوا بتزيد مع مربع السرعة. عشان كده السرعة الأعلى بتدي مدى أقل بكتير.`],
     eq:[`F = m*g*Crr + 0.5*rho*Cd*A*v^2`,
         `P_batt = F * v / eta`,
         `t = E_usable / P_batt`,
         `range = t * v`],
     table:{head:['السرعة','السحب','المدى النظري'],
       rows:[['20 كم/س','436 وات','67 كم'],
             ['30 كم/س','749 وات','58.5 كم'],
             ['45 كم/س','1,445 وات','45.5 كم']]},
     note:`الرقمين اللي في التقرير (35.6 على 45 و61 على 30) أقل وأعلى من الجدول ده لأنهم بيحسبوا Peukert وتفريغ فعلي مختلف. الفرق طبيعي، واللي يحسمه اختبار التفريغ.`},
    {h:'Peukert: ليه السحب العالي بياكل السعة',
     p:[`البطارية مش بتدي نفس الأمبير ساعة على أي سحب. لو سحبت 30 أمبير، السعة الفعلية أقل من لو سحبت 2 أمبير. السبب تفاعلات كيميائية داخلية، وبيتوصف بمعامل اسمه Peukert، للجل حوالي 1.1.`,
        `على 45 كم/س (30 أمبير) السعة الفعلية بتنزل لحدود 29 أمبير ساعة بدل 38. ده مش عيب في البطارية، ده طبعها.`],
     eq:[`t = H * (C / (I * H))^k        # H = ساعات المعدل المرجعي`,
         `C_eff = C * (I_ref / I)^(k-1)`,
         `k = 1.10 للجل  →  على 30 A: C_eff ≈ 29 Ah`]},
    {h:'التوالي والتطابق: قاعدة الأربعة',
     p:[`في التوالي، التيار بيمر في الأربعة بنفس القيمة، فلو واحدة أضعف، هي اللي بتحكم على الكل، والجهد عليها بينهار الأول. النتيجة إنها تتفضى وتتقلب قطبين، وباقي التلاتة يشحنوها بالعكس.`,
        `القاعدة: نفس الماركة، نفس السعة، نفس العمر، وتتقاس كل واحدة على حدة قبل التركيب. ممنوع تخلط قديم بجديد ولا مختلفة السعة.`],
     table:{head:['الفحص','الحد المقبول','لو خارج الحد'],
       rows:[['جهد الراحة بعد شحن كامل','12.6 – 12.8 V','مشحونة ناقصة أو تالفة'],
             ['الفرق بين الأربعة','أقل من 0.05 V','مش متطابقة'],
             ['جهد تحت حمل 10 أمبير','أعلى من 11.9 V','مقاومة داخلية عالية']]}},
    {h:'الحماية: الفيوز والقاطع والمفتاح',
     p:[`ثلاث حاجات مختلفة مش بديل عن بعض: الفيوز بيحمي السلك من القصر، القاطع بيفصل بإيدك في الطوارئ، والمفتاح بيفصل التشغيل العادي.`,
        `وأهم تفصيلة: <b>القاطع لازم يكون مصنف DC 48 فولت</b>. قاطع AC بيسيح ويقفل القوس الكهربي، وده خطر حريق.`],
     table:{head:['البند','المقاس','وظيفته'],
       rows:[['فيوز رئيسي','80 A','يحمي سلك 16 مم² من القصر'],
             ['قاطع طوارئ','48 V DC · 100 A','فصل يدوي سريع'],
             ['فيوز الموتور','60 A','حماية الكنترولر'],
             ['فيوز 12 فولت','10 A','الإضاءة والكشافات'],
             ['فيوز 5 فولت','5 A','الراسبيري والشاشة'],
             ['فيوز 3.3/إنذار','2 A','البازر وموتور الاهتزاز']]},
     note:`الفيوز بيتحط على السلك الموجب وقريب من البطارية، مش جنب الحمل. لو حصل قصر في النص، السلك كله قبل الفيوز بيبقى غير محمي.`},
    {h:'الكابل وهبوط الجهد',
     p:[`هبوط الجهد على الكابل بيوصل للكنترولر كأن البطارية فاضية، فيقطع. الحساب:`,
        `و 0.43 فولت من 48 يعني أقل من 1%، وده مقبول. لو السلك 6 مم² الرقم بيبقى 1.1 فولت وده اللي بيسبب القطع.`],
     eq:[`R = rho * L / A = 0.0175 * 6 / 16 = 6.6 mOhm`,
         `V_drop = 66 A * 6.6 mOhm = 0.43 V  (0.9%)`,
         `16 mm² = 6 AWG  →  تحمل حتى ~80 A في مسار قصير`]},
    {h:'الشحن وصندوق البطاريات',
     p:[`بطاريات الجل بتتشحن بجهد 14.4 فولت للبطارية في مرحلة الشحن السريع، و13.8 للتعويم. شاحن 48 فولت مخصص أسهل من أربع شواحن، بس لازم يكون له وضع Gel.`,
        `الصندوق: تهوية (البطارية بتطلع غاز في الشحن الزيادة)، تثبيت قوي (البطارية تقيلة ومتحركة)، وأغطية أطراف عشان مفيش حاجة معدنية تلمس الاتنين.`],
     eq:[`شحن سريع: 4 × 14.4 = 57.6 V`,
         `تعويم:    4 × 13.8 = 55.2 V`,
         `وزن 4 بطاريات 38 Ah ≈ 4 × 12 kg = 48 kg`]},
    {h:'اختبار التفريغ: الرقم الحقيقي',
     p:[`ده أهم اختبار في شغلك، وهو اللي بيحول كل الأرقام فوق من حساب لقياس. حمل ثابت، قياس كل دقيقة، وتوقف عند 42 فولت.`],
     ul:[`حمل ثابت (لمبات أو مقاومة) بسحب حوالي 20 أمبير.`,
         `قياس الجهد والتيار كل دقيقة وتسجيلهم في CSV.`,
         `التوقف فورًا عند 42 فولت — مش "شوية كمان".`,
         `حساب السعة الفعلية = التيار × الزمن بالساعات.`,
         `مقارنة النتيجة بـ 38 أمبير ساعة، وتحديث جدول النسبة اللي نوران بتستخدمه.`]},
    {h:'اللي لسه ناقص',
     p:[`الحسابات والمخطط جاهزين. اللي ناقص بطاريات حقيقية وتفريغ.`],
     ul:[`شراء 4 بطاريات متطابقة من نفس الدفعة وفحصها قبل التركيب.`,
         `اختبار تفريغ كامل بجدول CSV.`,
         `مراجعة صندوق البطارية مع يوسف بالمقاسات قبل اللحام.`,
         `قاطع DC مصنف 48 فولت — يتأكد من البيانات على القاطع نفسه مش من كلام البائع.`]}
  ],
  tasks:[
    {t:`يحسب السعة المطلوبة`, d:`power_calc.py: من المسافة وسحب الموتور وجهد 48. مثال: 16 أمبير ساعة لمدى 10 كم.`, out:`سعة مطلوبة بأرقام`},
    {t:`يعمل جدول أحمال`, d:`كل حاجة بتسحب: الموتور والكنترولر والراسبيري والشاشة والإنذار والإضاءة، سحب كل واحد بالساعة عشان يعرف السحب الكلي وزمن التشغيل.`, out:`جدول أحمال كامل`},
    {t:`يختار البطاريات`, d:`4 بطاريات Gel 12 فولت متطابقة النوع والسعة والعمر من 30 لـ 38 أمبير ساعة. مش ينفع يخلط قديم بجديد.`, out:`موديل ومصدر وسعر`},
    {t:`يحدد الحماية`, d:`فيوز رئيسي 80 أمبير، قاطع طوارئ مصنف 48 فولت DC، مفتاح تشغيل، وفيوزات فروع. وقايمة مشتريات بالأسعار والمقاسات.`, out:`جدول حماية + قايمة`},
    {t:`يرسم المخطط`, d:`البطاريات على التوالي، بلوك موجب وبلوك أرضي، أغطية أطراف، وكل سلك متسمي. ويتفق مع يوسف على مكان الصندوق بدري عشان المقاسات.`, out:`مخطط A3`},
    {t:`يحسب الكابل وهبوط الجهد`, d:`16 مم² ويحسب الهبوط على طول الكابل، لأن الهبوط بيوصل للكنترولر كأن البطارية فاضية.`, out:`0.43 فولت = أقل من 1%`},
    {t:`يكتب بروتوكول اختبار التفريغ`, d:`حمل ثابت، قياس كل دقيقة، تسجيل في CSV لحد 42 فولت. ممنوع ينزل تحت 42.`, out:`ملف CSV + منحنى تفريغ`},
    {t:`يكتب إجراءات السلامة`, d:`قفاز ونضارة ومكان جيد التهوية، فصل القاطع قبل أي شغل، وممنوع تركيب فيوز أكبر من المخصص.`, out:`ورقة سلامة معلقة في الورشة`}
  ],
  code:[
    {file:'battery.py', note:`نفس السكريبت اللي بيطلع المدى. شغله على اللابتوب وشوف الفرق بين 20 و30 و45 كم/س.`,
     code:`# battery.py - السعة والمدى واختبار التفريغ
PACK_V   = 48.0
PACK_AH  = 38.0
DOD      = 0.80      # أقصى تفريغ مسموح
ETA_DRIVE = 0.85     # من البطارية للعجلة
PEUKERT  = 1.10


def range_km(speed_kmh, crr=0.03, cda=0.42, mass=200.0, rho=1.2):
    v = speed_kmh / 3.6
    f = mass * 9.81 * crr + 0.5 * rho * cda * v * v
    p = f * v / ETA_DRIVE                       # وات من البطارية
    wh_usable = PACK_V * PACK_AH * DOD
    hours = wh_usable / p
    return hours * speed_kmh, p, hours


if __name__ == "__main__":
    wh = PACK_V * PACK_AH
    print("طاقة البطارية = %.0f Wh (%.0f فولت × %.0f أمبير ساعة)" % (wh, PACK_V, PACK_AH))
    print("المتاح فعليًا (%.0f%% تفريغ) = %.0f Wh" % (DOD * 100, wh * DOD))
    print()
    for s in (20, 30, 45):
        km, p, h = range_km(s)
        print("على %2d كم/س: سحب %5.0f وات · زمن %4.2f ساعة · مدى %5.1f كم"
              % (s, p, h, km))
    print()
    print("أقل جهد مسموح = 42 فولت (10.5 فولت للبطارية) — ممنوع النزول تحته")
    print("الشحن: 4 × 12 فولت · 14.4 فولت شحن سريع · 13.8 فولت تعويم")
`}
  ],
  files:[
    {n:'تقرير البطارية والحماية', d:'مع رسم صندوق البطاريات'},
    {n:'رسم صندوق البطاريات والحماية', d:'A3 بالمقاسات'},
    {n:'حسابات ومقايسة البطارية', d:'إكسل بمعادلات حية'},
    {n:'battery.py', d:'سكريبت المدى بيرسم 4 رسومات ويطلع تقرير عربي'}
  ],
  links:[
    {label:'Python — تنزيل', url:'https://www.python.org/downloads/', note:'لتشغيل battery.py'},
    {label:'Fritzing', url:'https://fritzing.org/', note:'رسم التوصيل بشكل مفهوم'},
    {label:'KiCad', url:'https://www.kicad.org/', note:'لو حبيت مخطط احترافي'},
    {label:'شحن بطاريات الرصاص', url:'https://batteryuniversity.com/article/bu-403-charging-lead-acid', note:'منحنيات الشحن والتفريغ'},
    {label:'Peukert law', url:'https://en.wikipedia.org/wiki/Peukert%27s_law', note:'المعادلة اللي بتفسر نقص السعة على السحب العالي'}
  ],
  probs:[
    {q:'البطارية بتسخن أو بتت sulfated', a:'شاحن غلط أو تفريغ عميق. متسبش البطارية تحت 42 فولت ولا مرة.'},
    {q:'بطارية بتخلص قبل التانية', a:'الأربعة مش متطابقين. نفس الماركة والسعة والعمر، ويقيس كل واحدة على حدة.'},
    {q:'الفيوز بيضرب على طول', a:'فيه قصر. يدور عليه، وممنوع يكبّر الفيوز عشان يمشي الحال.'},
    {q:'هبوط جهد كبير والكنترولر بيقطع', a:'كابل طويل أو رفيع. يقصّر المسافة ويزود المقطع ويشد الأطراف كويس.'},
    {q:'الصندوق مش داخل مكانه', a:'المقاسات اتحسبت متأخر. يتفق مع يوسف من أول أسبوع.'},
    {q:'قاطع الطوارئ بيسيح', a:'مصنف AC مش DC. لازم يكون مصنف 48 فولت DC.'}
  ],
  coords:[
    {name:'شاهندة', id:'shahenda', what:'تقسيم الفيوزات والمحولات، والفيوز الرئيسي والكابل 16 مم².'},
    {name:'يوسف هاني', id:'youssef', what:'مكان صندوق البطاريات ومقاساته على الشاسيه.'},
    {name:'نوران', id:'nouran', what:'معايرة نسبة الشحن من نتايج التفريغ الحقيقي.'},
    {name:'محمود أحمد', id:'mahmoudahmed', what:'مسار أسلاك الإضاءة لحد لوحة التوزيع.'}
  ]
},

/* ============================ 7 · يوسف هاني ============================ */
{
  id:'youssef', name:'يوسف هاني', full:'يوسف هاني أحمد · فريق الميكانيكا',
  teamLabel:'فريق الميكانيكا', color:'#FFB300', roleShort:'الشاسيه',
  one:`الشاسيه هو الحاجة الوحيدة اللي كل الفرق بتستنى منها. البطاريات والموتور والشاشة والكاميرا والكرسي كلهم بيقعدوا عليه، وأي مقاس غلط فيه بيوقف التيم كله.`,
  status:`التصميم والرسومات والمقايسة جاهزين، والرسومات اتصلحت بعد مراجعة خمس غلطات. الفاضل الحديد والورشة.`,
  nums:[
    {v:'40×40×2', l:'ماسورة St37 المختارة'},
    {v:'2.42', l:'معامل الأمان عند 2.5 جي'},
    {v:'2.34 مللي', l:'الترخيم من حد 5 مللي'},
    {v:'200 كجم', l:'الوزن الكلي المفترض'},
    {v:'6,770 ج', l:'مقايسة الشاسيه'}
  ],
  theory:[
    {h:'الأحمال: من الوزن للقوة',
     p:[`الوزن الساكن 200 كجم = 1,962 نيوتن موزعة على أربع عجل. لكن الشاسيه مش بيتحمل الوزن الساكن بس: المطب والفرملة بيضاعفوا الحمل.`,
        `المعامل المتعارف عليه في التصميم 2.5 جي للمطبات، يعني الحمل بيبقى 4,905 نيوتن. والتصميم بيتحسب على الرقم ده مش على الساكن.`],
     eq:[`W_static = 200 * 9.81 = 1,962 N`,
         `W_bump   = 1,962 * 2.5 = 4,905 N`,
         `توزيع تقريبي: 40% قدام · 60% ورا (الموتور والبطاريات ورا)`],
     note:`لو حطيت البطاريات في النص، التوزيع بيتغير وكل الحسابات اللي بعدها بتتغير. التوزيع ده هو اللي في الرسم.`},
    {h:'كمرة بسيطة: المعادلات اللي بتحكم كل حاجة',
     p:[`كل قايم في الشاسيه بيتعامل ككمرة مدعومة من الطرفين وحملها موزع. عندنا تلات أرقام بنحسبهم: عزم القصور (I)، معامل المقطع (W)، والإجهاد (σ).`,
        `الإجهاد لازم يبقى أقل من إجهاد خضوع الصلب (235 ميجا للـ St37) بمعامل أمان، والترخيم لازم يبقى أقل من الحد المسموح.`],
     eq:[`I = (a^4 - b^4) / 12          # a الضلع الخارجي · b الداخلي`,
         `W = I / (a/2)`,
         `M = w * L^2 / 8                # حمل موزع على مدى L`,
         `sigma = M / W                  # لازم < 235 MPa / معامل الأمان`,
         `delta = 5*w*L^4 / (384*E*I)    # E = 200 GPa`],
     note:`المعادلات دي مكتوبة في ملف chassis_beam.py اللي معاك، فتقدر تغير المدى أو الحمل وتشوف النتيجة فورًا.`},
    {h:'ليه 40×40×2 بالظبط',
     p:[`جربنا تلات مقاطع بنفس الحمل والمدى. 30×30 بيرسب: الإجهاد عالي والترخيم فوق الحد. 50×50 شغال بس زيادة وزن وتكلفة من غير داعي.`],
     table:{head:['المقطع','الإجهاد','معامل الأمان','الترخيم','القرار'],
       rows:[['30×30×2','172 MPa','1.37','7.2 mm','مرفوض'],
             ['40×40×2','92 MPa','2.56','2.9 mm','مختار'],
             ['50×50×2','57 MPa','4.12','1.4 mm','زيادة مش لازمة']]},
     note:`الأرقام في ملف الحسابات المسلَّم (2.42 و2.34) محسوبة على المدى النهائي من الرسم، والجدول ده على مدى 1.10 م كمثال. نفس المعادلات، مدى مختلف.`},
    {h:'اللحام: المكان اللي التصميم بيتكسر فيه',
     p:[`شاسيه ملحوم صح بيبقى أقوى من المعدن نفسه، وملحوم غلط بيبقى أضعف نقطة فيه. المشكلة مش اللحام، المشكلة الحرارة والانكماش.`,
        `<b>قاعدة الترتيب</b>: لحام من النص للطرف بالتبادل، مش خط واحد متصل. و<b>جيج</b> (jig) مستوية بتخلي الشاسيه ما يلتويش.`],
     ul:[`جيج مستوي بمقاسات مربعة قبل أي لحام.`,
         `قياس الأقطار المتقابلة بعد كل مرحلة لحام، مش في الآخر.`,
         `جسات (gussets) عند الزوايا اللي فيها حمل متغير زي قاعدة الموتور وقاعدة الكرسي.`,
         `تبريد بطيء — ممنوع مياه على اللحام السخن.`,
         `فحص بصري لكل لحام: مفيش مسام ولا حرق ولا شرخ.`]},
    {h:'الهندسة: الأبعاد اللي بتحدد كل حاجة',
     p:[`الأبعاد مش أرقام حرة، كل واحد منها بيتحكم في حاجة تانية.`],
     table:{head:['البعد','القيمة','بيتحكم في إيه'],
       rows:[['قاعدة العجل','1.50 م','ثبات العربية ونصف قطر اللف'],
             ['المسافة بين العجل','1.20 م','الاتزان الجانبي والمساحة للبطاريات'],
             ['الخلوص الأرضي','82 مللي','أقل نقطة = ترس 60 سن'],
             ['ارتفاع الكرسي','حسب وضعية السواق','مركز الثقل ومدى الرؤية'],
             ['مدى صندوق البطارية','350 مللي','صندوق أبو السعود']]},
     note:`أي بعد من دول يتغير، لازم يتبعت للتيم قبل التنفيذ. الكرسي والشاشة والكاميرا كلهم متعتمدين على الأرقام دي.`},
    {h:'الخمس غلطات اللي اتصلحت في الرسم',
     p:[`الرسومات اتقدمت مرة واتراجعت، والمراجعة طلعت خمس حاجات لو دخلت الورشة كده كانت هتكلف إعادة عمل.`],
     table:{head:['الغلطة','الصح'],
       rows:[['الكاوتش الخلفي مرسوم 280 مللي','406 مللي (400-8) — كل ارتفاع بيتحسب عليه'],
             ['المحور 35 مللي C45','25 مللي مع رولمان 6205'],
             ['ترس العجلة غير محدد','60 سن بقطر 243 — كان هيقعد 18 مللي من الأرض'],
             ['صينية البطارية 200 مللي على دعامات 350','لازم تتسع للصندوق كامل'],
             ['تفاصيل التوجيه ناقصة','ذراع 20.6 سم وزوايا أكرمان مع محمود أحمد']]},
     note:`أي رسمة بتطلع للورشة لازم يكون عليها رقم نسخة وتاريخ، والورشة تشتغل على آخر نسخة بس.`},
    {h:'جدول الفحص بعد اللحام',
     p:[`الفحص ده بيتم بعد كل مرحلة، مش في الآخر. التصحيح والسخن لسه دافي أسهل بكتير من القطع.`],
     table:{head:['الفحص','الحد','الأداة'],
       rows:[['استقامة القوايم','±2 مللي','مسطرة معدن + ميزان'],
             ['الأقطار المتقابلة','±3 مللي','شريط قياس'],
             ['تعامد الزوايا','±1°','زاوية نجارة'],
             ['ارتفاع الخلوص','82 مللي ±5','متر'],
             ['قواعد المكونات','مطابقة للرسم','شريط + الرسم']]}},
    {h:'اللي لسه ناقص',
     p:[`التصميم جاهز. اللي ناقص حديد وورشة.`],
     ul:[`تسعيرة من ورشتين على الرسومات النهائية قبل أي قص.`,
         `مراجعة مكان صندوق البطارية مع أبو السعود بالمقاسات.`,
         `قواعد الشاشة والكاميرا والحساس جاهزة قبل يوم التجميع.`,
         `صور للشاسيه في كل مرحلة لحام للتقرير.`]}
  ],
  tasks:[
    {t:`ينزل سوليدوركس ويجهز الرخصة`, d:`من صفحة الطلبة على solidworks.com وبكارت الكلية.`, out:`برنامج شغال على جهازه`},
    {t:`يرسم الشاسيه كامل`, d:`بأبعاد العربية ووضعية قعدة السواق، ويحدد مكان البطاريات الأربعة والموتور والكنترولر والمحولات والكرسي.`, out:`ملف تجميع كامل`},
    {t:`يوزع الأحمال`, d:`الوزن الكلي 200 كجم موزعة على القوايم، وحمل كل وصلة على حدة.`, out:`جدول أحمال على كل قايم`},
    {t:`يعمل Simulation`, d:`يشوف الأماكن اللي فوق الحد ويقويها من دلوقتي مش بعد اللحام.`, out:`صورة الإجهادات`},
    {t:`يختار المقاطع`, d:`40×40×2 ستي 37 بعد تحليل 4 مقاطع. 30×30 بيرسب بمعامل أمان 1.37.`, out:`قرار مكتوب بسببه`},
    {t:`يطلع رسومات تصنيع PDF`, d:`كل مقاس وزاوية ورقم ماسورة، ورقم نسخة وتاريخ على كل لوحة.`, out:`PDF جاهز للورشة`},
    {t:`ياخد تسعيرة من ورشتين`, d:`على الرسومات دي قبل أي قص.`, out:`تسعيرتين مكتوبتين`},
    {t:`يعمل جدول فحص بعد كل لحام`, d:`الاستقامة والزوايا، عشان أي عوجة تتظبط وهي سخنة.`, out:`جدول فحص موقّع`},
    {t:`يجهز قواعد الشاشة والكاميرا والحساس`, d:`بمقاساتها، لأن شيماء وبهاء ونوران مستنيينها.`, out:`قواعد متلحمة في مكانها`}
  ],
  code:[
    {file:'chassis_beam.py', note:`بيحسب المقطع اللي يناسب مدى وحمل معينين. غيّر SPAN لمدى الشاسيه الحقيقي.`,
     code:`# chassis_beam.py - كمرة الشاسيه: إجهاد وترخيم
TUBE_A  = 0.040       # ضلع الماسورة الخارجي
TUBE_T  = 0.002       # السمك
SPAN    = 1.10        # المسافة بين الدعامات (يتغير حسب الرسم)
MASS    = 200.0
G       = 9.81
G_LOAD  = 2.5         # حمل ديناميكي (مطب)
RAILS   = 2           # عدد القوايم اللي بتشيل
E       = 200e9       # معامل يونج للصلب
RE      = 235e6       # إجهاد الخضوع St37
DEF_LIMIT = 0.005     # حد الترخيم 5 مللي


def section(a, t):
    b = a - 2 * t
    I = (a ** 4 - b ** 4) / 12.0
    W = I / (a / 2)
    return I, W


if __name__ == "__main__":
    for a, t in [(0.030, 0.002), (0.040, 0.002), (0.050, 0.002)]:
        I, W = section(a, t)
        load = MASS * G * G_LOAD / RAILS
        w = load / SPAN
        M = w * SPAN ** 2 / 8
        sigma = M / W
        delta = 5 * w * SPAN ** 4 / (384 * E * I)
        print("ماسورة %.0f×%.0f×%.0f:  I = %6.0f mm4  sigma = %5.1f MPa  "
              "معامل أمان = %4.2f  ترخيم = %4.2f mm %s"
              % (a * 1000, a * 1000, t * 1000, I * 1e12, sigma / 1e6,
                 RE / sigma, delta * 1000,
                 "OK" if delta < DEF_LIMIT and RE / sigma > 1.5 else "مرفوض"))
`}
  ],
  files:[
    {n:'تقرير الشاسيه', d:'مع رسم الشاسيه'},
    {n:'رسم الشاسيه', d:'بعد تصحيح ترقيم اللوحة والغلطات الخمسة'},
    {n:'حسابات ومقايسة الشاسيه', d:'إكسل بمعادلات حية'}
  ],
  links:[
    {label:'SolidWorks للطلبة', url:'https://www.solidworks.com/product/students', note:'رخصة الطالب بكارت الكلية'},
    {label:'Python — تنزيل', url:'https://www.python.org/downloads/', note:'لتشغيل chassis_beam.py'},
    {label:'خواص مقاطع الصلب', url:'https://www.engineeringtoolbox.com/square-hollow-structural-sections-hss-d_1478.html', note:'أبعاد وخصائص المواسير المربعة'},
    {label:'إجهادات الخضوع للصلب St37', url:'https://en.wikipedia.org/wiki/Structural_steel', note:'المرجع اللي بتكتب منه في التقرير'}
  ],
  probs:[
    {q:'الورشة بتنفذ على رسمة قديمة', a:'رقم اللوحة والتاريخ على كل رسمة، ومراجعة القطر والطول قبل القص.'},
    {q:'الشاسيه اتلوى بعد اللحام', a:'لحام على جيج وفحص الأقطار المتقابلة بعد كل مرحلة، والتصحيح وهو سخن.'},
    {q:'خروم مش متطابقة', a:'يتعمل الخرم بعد التجميع مش قبله، أو بمثقاب مغناطيسي على مكانه.'},
    {q:'شروخ عند الوصلات', a:'جسات (gussets) عند الزوايا اللي فيها حمل متغير.'},
    {q:'الكاوتش الخلفي مرسوم 280 مش 406', a:'كانت واحدة من خمس غلطات اتصلحت. أي ارتفاع في الشاسيه بيتحسب على 406.'},
    {q:'صندوق البطارية مش داخل', a:'المقاسات تتاخد من أبو السعود من أول أسبوع مش في الآخر.'}
  ],
  coords:[
    {name:'فتحي', id:'fathy', what:'قواعد الكرسي والفرامل وحامل موتور الاهتزاز.'},
    {name:'محمود أحمد', id:'mahmoudahmed', what:'المحور الخلفي والتوجيه وقواعد العجل.'},
    {name:'محمود أبو السعود', id:'abuelsaoud', what:'مكان ومقاسات صندوق البطاريات.'},
    {name:'شيماء', id:'shaimaa', what:'قاعدة الشاشة.'},
    {name:'بهاء', id:'bahaa', what:'حامل الكاميرا.'},
    {name:'نوران', id:'nouran', what:'قاعدة حساس السرعة.'}
  ]
},

/* ============================ 8 · فتحي ============================ */
{
  id:'fathy', name:'فتحي', full:'فتحي توفيق عبدالله · فريق الميكانيكا',
  teamLabel:'فريق الميكانيكا', color:'#FFB300', roleShort:'الفرامل والكرسي ونقل الحركة',
  one:`العربية لازم تقف، والسواق لازم يقعد في مكان صح، والاهتزاز لازم يوصله مش يضيع في الفوم. تلات حاجات بسيطة في الكلام، وكل واحدة فيها حساب.`,
  status:`الحسابات وتصميم الكرسي والرسمة والمقايسة جاهزين. الفاضل قطع الفرامل والتركيب والتجربة.`,
  nums:[
    {v:'21.4 م', l:'مسافة التوقف من 45 كم/س بالخلفي لوحده'},
    {v:'120 كجم', l:'الكرسي بيستحملها مع الحزام'},
    {v:'3.5', l:'معامل أمان الهيكل'},
    {v:'+800 ج', l:'فرامل قدام (توصية)'},
    {v:'4,540 ج', l:'مقايسة الفرامل والكرسي'}
  ],
  theory:[
    {h:'مسافة التوقف: الرقم اللي بيقرر كل حاجة',
     p:[`مسافة التوقف بتتحسب من الطاقة الحركية: كلها لازم تتاكل بالاحتكاك. والقوة بتعتمد على الاحتكاك بين التيل والديسك، والوزن، وكام عجلة بتفرمل.`,
        `لو الفرامل خلفي بس، الوزن بيتنقل للقدام وقت الفرملة، فالعجل الخلفي بيبقى عليه حمل أقل، والاحتكاك المتاح بيقل. المعامل الواقعي هنا 0.62 من الاحتكاك الكامل.`],
     eq:[`a = mu * g * k            # k = 0.62 للخلفي لوحده`,
         `d = v^2 / (2*a)`,
         `v = 45/3.6 = 12.5 m/s  →  a = 3.65 m/s²  →  d = 21.4 m`],
     note:`21.4 متر من 45 كم/س رقم كبير. عربية فيها كاميرا وحساسات وبتفرمل على 21 متر مش عربية آمنة، وده سبب توصية الفرامل الأمامية.`},
    {h:'قوة الفرامل والعزم',
     p:[`بعد ما عرفنا التباطؤ المطلوب، القوة = الكتلة × التباطؤ. والعزم على المحور = القوة × نصف قطر العجلة، وبعدها القوة على الديسك.`],
     eq:[`F = m * a = 200 * 3.65 = 730 N`,
         `T_axle = F * r = 730 * 0.203 = 148 N.m   (74 لكل عجلة)`,
         `F_disc = T_axle / r_disc = 148 / 0.10 = 1,480 N`],
     table:{head:['السرعة','المسافة (خلفي لوحده)'],
       rows:[['20 كم/س','4.2 م'],
             ['30 كم/س','9.5 م'],
             ['40 كم/س','16.9 م'],
             ['45 كم/س','21.4 م']]},
     note:`الجدول ده هو اللي بيتكتب في التقرير، وبيتقاس جنبه المسافة الحقيقية على أسفلت جاف.`},
    {h:'ديسك ولا درام، وهل نضيف فرامل قدام',
     p:[`الديسك أسهل في الصيانة وبيتبريد أحسن، والدرام أرخص وأقوى في أول الفرملة. لعربية سرعتها 45 كم/س، الديسك الخلفي كفاية للوقوف العادي.`,
        `لكن مسافة 21 متر مش أمان. إضافة فرامل قدام بتوصل التباطؤ لحوالي 5.9 م/ث²، والمسافة تنزل لـ 13.3 متر — يعني بتحوش 8 متر. بـ800 جنيه، ده أرخص تحسين أمان في المشروع.`],
     eq:[`بدون قدام:  21.4 م`,
         `مع قدام:    13.3 م`,
         `الفرق:       8.1 م  (38% أقل)`]},
    {h:'الكرسي: مش كرسي، ده نقطة تثبيت',
     p:[`الكرسي بيستحمل وزن السواق + حمل الفرملة + حمل المطب. الحساب على 120 كجم معامل أمان 3.5 على الهيكل.`,
        `والأهم: <b>نقاط تثبيت الحزام على المعدن</b>، مش على القماش ولا على قاعدة بلاستيك. الحزام بيشتغل على نقاط التثبيت دي بأضعاف وزن الجسم.`],
     eq:[`حمل التصميم = 120 * 9.81 * 3.5 = 4,120 N`,
         `الحزام: 3 نقاط على المعدن، وسمك القاعدة 3 مللي على الأقل`],
     note:`وضعية القعدة: ميل الظهر 15 – 20 درجة، والمسافة للبدالات تسمح بدوسة كاملة والركبة مش مفرودة تمامًا.`},
    {h:'موتور الاهتزاز: المكان هو كل الفرق',
     p:[`موتور الاهتزاز لازم يتحس. لو ركبته على فوم أو على حاجة سايبة، الاهتزاز بيتشرب قبل ما يوصل للسواق، والإنذار بيبقى موجود على الورق ومش موجود في الحقيقة.`,
        `التركيب: على الهيكل المعدني أو قاعدة الكرسي المعدن مباشرة. والتشغيل بـ PWM بيبدأ من صفر ويطلع بالتدريج عشان ما يبقاش خبطة.`],
     eq:[`GPIO25 → MOSFET → motor(-) · motor(+) → +5V`,
         `1N4007 flyback على طرفي الموتور`,
         `soft start: 0 → 180 خلال 300 ms`,
         `نمط الإنذار: 3 ث شغل · 1 ث راحة`]},
    {h:'نقل الحركة: السلسلة',
     p:[`السلسلة بتنقل 2,000 وات من الموتور للعجلة بنسبة 5:1. لو مشدودة زيادة بتاكل الرولمان، ولو مرتخية بتقفز.`,
        `الشد الصح: 10 – 15 مللي حركة في نص المسافة بين الترسين. والاتزان مهم زي الشد: لو الترسين مش في نفس المستوى، السلسلة بتاكل من الجنب.`],
     eq:[`slack = 10 – 15 mm في منتصف المسافة`,
         `alignment: الترسين في نفس المستوى ± 1 mm`,
         `نسبة 12T / 60T = 5:1`],
     note:`اتزان السلسلة بيتقاس بمسطرة على الترسين، مش بالعين. السلسلة اللي مش متزنة بتقطع في أسبوع.`},
    {h:'جدول اختبار التوقف',
     p:[`الاختبار بيتعمل على أسفلت جاف، بنفس السواق، وكل سرعة 3 مرات، وبيتاخد المتوسط.`],
     table:{head:['السرعة','المحسوب','المقاس 1','المقاس 2','المقاس 3'],
       rows:[['20 كم/س','4.2 م','','',''],
             ['30 كم/س','9.5 م','','',''],
             ['40 كم/س','16.9 م','','',''],
             ['45 كم/س','21.4 م','','','']]},
     note:`لو المقاس أكبر من المحسوب بـ 20%، فيه هوا في الدايرة أو التيل مش متطبع. يتصلح قبل أي تجربة سرعة أعلى.`},
    {h:'اللي لسه ناقص',
     p:[`الحسابات والتصميم جاهزين. اللي ناقص قطع وتركيب.`],
     ul:[`قرار الفرامل الأمامية: تتضاف ولا لأ (التوصية: تتضاف).`,
         `شراء قطع الفرامل بالماركة والمقاس من الجدول.`,
         `تفريغ هوا الدايرة قبل أول تجربة، وكل مرة بعد أي فك.`,
         `تجربة الاهتزاز على الكرسي المركب فعليًا مش على الورق.`]}
  ],
  tasks:[
    {t:`يحسب مسافة التوقف`, d:`brake.py: وزن 200 كجم، سرعة 45 كم/س، ومعامل احتكاك واقعي مش مثالي.`, out:`21.4 م + جدول سرعات`},
    {t:`يحسب نسبة التخفيض مع شاهندة`, d:`gear.py من سرعة الموتور تحت الحمل وقطر عجلة 0.406 م.`, out:`5:1 متفق عليها`},
    {t:`يقرر ديسك ولا درام`, d:`من ناتج الحساب، ويكتب قايمة قطع الفرامل بالماركة والمقاس.`, out:`قرار + قايمة شراء`},
    {t:`يصمم الكرسي`, d:`وضعية السواق وارتفاعه ونوع الحزام، ويرسم قاعدة الكرسي اللي بتتحمل 120 كيلو.`, out:`رسم قاعدة الكرسي`},
    {t:`يحدد مكان البدالات`, d:`بدال الفرامل والبنزين ومفتاح قطع الفرامل، ويتفق مع شاهندة على التوصيل.`, out:`مقاسات البدالات`},
    {t:`يجهز حامل موتور الاهتزاز`, d:`متثبت على الهيكل مباشرة عشان الاهتزاز يوصل للسواق. لو ركبه على الفوم، الاهتزاز بيضيع.`, out:`حامل معدني ملحوم`},
    {t:`يعمل جدول اختبار التوقف`, d:`سرعات تدريجية لحد 45، والمسافة المقاسة جنب المحسوبة.`, out:`جدول بفراغات للقياس`},
    {t:`يكتب خطوات تفريغ الهوا والفحص`, d:`قبل أول تجربة، وكل مرة بعد أي فك.`, out:`ورقة خطوات`}
  ],
  code:[
    {file:'brake.py', note:`بيحسب مسافة التوقف والقوة والعزم. غيّر k لو ضفت فرامل قدام.`,
     code:`# brake.py - مسافة التوقف وقوة الفرامل
import math

MASS = 200.0
G    = 9.81
MU   = 0.60          # احتكاك تيل/ديسك جاف
K_REAR_ONLY = 0.62   # نقل الحمل للقدام: الخلفي لوحده بيستخدم 62% من الاحتكاك
V_KMH = 45.0
R_WHEEL = 0.203      # نصف قطر العجلة


def stopping(v_kmh, k):
    v = v_kmh / 3.6
    a = MU * G * k
    d = v * v / (2 * a)
    t = v / a
    return a, d, t


if __name__ == "__main__":
    print("كتلة %.0f كجم · mu %.2f" % (MASS, MU))
    for label, k in [("خلفي لوحده", K_REAR_ONLY), ("أربع عجلات", 1.0)]:
        a, d, t = stopping(V_KMH, k)
        print("%-12s a = %.2f m/s²   مسافة = %5.1f م   زمن = %.2f ث"
              % (label, a, d, t))

    a, d, t = stopping(V_KMH, K_REAR_ONLY)
    F = MASS * a
    T = F * R_WHEEL / 2          # على محور العجلتين الخلفيتين
    print()
    print("قوة الفرامل المطلوبة = %.0f N" % F)
    print("عزم على المحور = %.0f N.m  (%.0f N.m لكل عجلة)" % (T, T / 2))
    print("قوة على الديسك (نصف قطر 100 مللي) = %.0f N" % (T / 0.10))
    for v in (20, 30, 40, 45):
        _, dd, _ = stopping(v, K_REAR_ONLY)
        print("من %2d كم/س → %5.1f متر" % (v, dd))
`}
  ],
  files:[
    {n:'تقرير الفرامل والكرسي', d:'مع نقل الحركة والرسم'},
    {n:'رسم الفرامل ونقل الحركة', d:'PDF'},
    {n:'حسابات ومقايسة الفرامل', d:'إكسل بمعادلات حية'}
  ],
  links:[
    {label:'Python — تنزيل', url:'https://www.python.org/downloads/', note:'لتشغيل brake.py'},
    {label:'شرح أنظمة الفرامل', url:'https://en.wikipedia.org/wiki/Bicycle_brake', note:'مفاهيم الديسك والدرام والاحتكاك'},
    {label:'حساب مسافة التوقف', url:'https://en.wikipedia.org/wiki/Braking_distance', note:'المعادلة الأساسية اللي في التقرير'}
  ],
  probs:[
    {q:'البدال طري ومش ماسك', a:'هوا في الدايرة. تفريغ هوا من جديد.'},
    {q:'الفرامل بتشد في ناحية', a:'ضبط ناحية واحدة أو زيت على الديسك. تنظيف وضبط.'},
    {q:'مسافة التوقف طويلة', a:'21.4 متر على الخلفي لوحده مش أمان لعربية فيها كاميرا وحساسات. التوصية تضيف فرامل قدام بـ800 جنيه.'},
    {q:'الاهتزاز ضعيف على الكرسي', a:'الموتور مركب على فوم أو على حاجة سايبة. يتركب على الهيكل مباشرة أو على قاعدة الكرسي المعدن.'},
    {q:'قاعدة الكرسي بتشرخ', a:'جسات وتقوية عند الوصلات، ومراجعة اللحام.'},
    {q:'الحزام مش ثابت', a:'نقاط تثبيت الحزام على المعدن مش على القماش، وبمقاس الحزام الصح.'}
  ],
  coords:[
    {name:'شاهندة', id:'shahenda', what:'نسبة نقل الحركة ومفتاح قطع الفرامل.'},
    {name:'يوسف هاني', id:'youssef', what:'قواعد الكرسي والفرامل على الشاسيه.'},
    {name:'نوران', id:'nouran', what:'توصيل موتور الاهتزاز وتشغيله من الـ ESP32.'},
    {name:'محمود أحمد', id:'mahmoudahmed', what:'ارتفاع العربية ونسبة النقل على نفس العجل.'}
  ]
},

/* ============================ 9 · محمود أحمد ============================ */
{
  id:'mahmoudahmed', name:'محمود أحمد', full:'محمود أحمد عبدالرحمن · فريق الميكانيكا',
  teamLabel:'فريق الميكانيكا', color:'#FFB300', roleShort:'العجل والتوجيه والإضاءة',
  one:`العجل والمحور والتوجيه والإضاءة: العربية تمشي في خط مستقيم، وتلف بأكرمان صح، وتنور. وأي خلوص غلط هنا بيخلي العجل يحك في الشاسيه.`,
  status:`تصميم العجل والتوجيه والرسمة والحسابات جاهزين. الفاضل الشراء والتركيب والتجربة.`,
  nums:[
    {v:'406 مللي', l:'قطر العجل 400-8'},
    {v:'6.1', l:'معامل أمان المحور 25 مم'},
    {v:'28,344 ساعة', l:'عمر رولمان 6205'},
    {v:'28° / 20.5°', l:'أكرمان: داخلية / خارجية'},
    {v:'12,762 ج', l:'مقايسة العجل والتوجيه'}
  ],
  theory:[
    {h:'العجل: أول رقم في العربية كلها',
     p:[`قطر العجل 406 مللي مش رقم عشوائي، هو اللي كل حاجة بتتحسب عليه: نسبة النقل، الخلوص الأرضي، حساس السرعة، ومسافة الفرملة.`,
        `والحمل على العجلة الواحدة: 200 كجم على 4 عجل = 490 نيوتن ساكن، وعند 3 جي (مطب) بيبقى 1,472 نيوتن. العجلة والرولمان لازم يستحملوا الرقم التاني.`],
     eq:[`D = 406 mm  (مقاس 400-8)`,
         `W_static = 200*9.81/4 = 490 N`,
         `W_3g     = 490 * 3 = 1,472 N`]},
    {h:'المحور والرولمان',
     p:[`المحور الخلفي 25 مللي صلب C45. الحساب على الانحناء: العزم الأقصى عند منتصف المسافة، والإجهاد = 32M / (π d³).`,
        `وعمر الرولمان بيتحسب بمعادلة L10: نسبة الحمل الديناميكي للحمل الفعلي مكعبة. الرقم 28,344 ساعة يعني أكتر من عمر المشروع بكتير.`],
     eq:[`sigma = 32*M / (pi*d^3)   d = 25 mm`,
         `L10 = (C/P)^3 * 10^6 / (60*n)   [ساعات]`,
         `C(6205) = 14 kN · P = 1.4 kN · n = 588 rpm`,
         `L10 = 1000 * 10^6 / (60*588) = 28,344 h`],
     note:`الرولمان 6205 على محور 25 مللي هو المقاس القياسي، ومتوفر في أي محل رولمان. متغيروش لمقاس أغرب.`},
    {h:'أكرمان: إزاي العربية تلف من غير ما العجل يزحلق',
     p:[`لو العجلتين الأماميتين لفّوا بنفس الزاوية، العجلة الداخلية بتزحلق لأن مسارها أقصر. أكرمان بيحل ده: العجلة الداخلية بتلف أكتر من الخارجية.`,
        `العلاقة بتربط الزاويتين بقاعدة العجل والمسافة بين العجل. النتيجة: داخلية 28 درجة، خارجية 20.5.`],
     eq:[`cot(delta_out) - cot(delta_in) = track / wheelbase`,
         `cot(delta_out) = 1.20/1.50 + cot(28°) = 0.80 + 1.881`,
         `delta_out = 20.5°`,
         `ذراع التوجيه 20.6 سم  →  حركة الرف 9.7 سم`],
     note:`ذراع التوجيه لازم يكون شاور على منتصف المحور الخلفي — دي القاعدة اللي بتخلي أكرمان يشتغل فعليًا مش على الورق.`},
    {h:'نصف قطر اللف',
     p:[`ده الرقم اللي بيهم لو العربية هتركن جنب حيطة أو تلف في مكان ضيق.`],
     eq:[`R_outer = wheelbase / tan(delta_out) + track/2`,
         `R_outer = 1.50 / tan(20.5°) + 0.60 = 4.62 m`,
         `أقصى ركن ممسوح ≈ 4.77 m`],
     note:`قارن الرقم ده بعرض الشاسيه والرفارف قبل اللحام. لو الركن الممسوح أكبر من المساحة المتاحة، العجلة بتحك.`},
    {h:'زوايا التوجيه: الأرقام الصغيرة اللي بتفرق',
     p:[`أربع زوايا بتحدد إحساس الدركسون وثبات العربية. أي واحدة غلط، العربية بتحس غلط على الطريق.`],
     table:{head:['الزاوية','القيمة','بتعمل إيه'],
       rows:[['Caster','8 – 10°','رجوع الطارة لوحدها بعد اللف'],
             ['KPI','10°','ثبات على السرعة'],
             ['Toe-in','2 – 3 مللي','يمنع العربية من التمايل'],
             ['Camber','0°','تآكل متساوي للكاوتش']]},
     note:`Toe-in بيتقاس بمسطرة بين العجلتين من قدام ومن ورا، والفرق 2 – 3 مللي. الرقم ده صغير بس إحساسه كبير.`},
    {h:'قوة التوجيه على الطارة',
     p:[`لو النسبة عالية، اللف بيبقى تقيل. نسبة 6:1 بيدي قوة يد حوالي 16 – 26 نيوتن، وده مريح لسواق بيلف بسرعة.`],
     eq:[`F_hand = (0.10 * m * g) / ratio / 2`,
         `      = (0.10 * 200 * 9.81) / 6 / 2 = 16 N`,
         `بنسبة 6:1  →  16 – 26 N مريحة`]},
    {h:'الإضاءة: كشاف وحساب',
     p:[`كشاف LED أمامي 12 فولت من 10 لـ 20 وات، ونور خلفي وعاكس. الحساب مش على الوات، على التيار والسلك.`,
        `كابل 1.5 مم² وفيه فيوز 5 أمبير على الخط، ومفتاح على التابلوه.`],
     eq:[`I = P/V = 20/12 = 1.67 A`,
         `كابل 1.5 mm² كفاية · فيوز 5 A`,
         `هبوط الجهد على 4 م: 0.08 V`]},
    {h:'الحساس والمغناطيس',
     p:[`حساس السرعة بيقرا مغناطيس على العجلة. الفجوة بينهم هي اللي بتحدد لو بيقرا ولا لأ.`],
     eq:[`الفجوة: 3 – 8 مللي`,
         `10 مغناطيسات موزعة بانتظام على محيط العجلة`,
         `المغناطيس مثبت ميكانيكيًا مش بلزق`],
     note:`المغناطيس اللي بيتحرك أو بيبعد عن 8 مللي بيدي سرعة صفر أو أرقام بتقفز. التثبيت الميكانيكي مش رفاهية.`},
    {h:'اللي لسه ناقص',
     p:[`التصميم جاهز. اللي ناقص شراء وتركيب وضبط.`],
     ul:[`تسعيرة نهائية على العجل والمحاور والرف قبل الشراء.`,
         `قرار رف التوجيه: جاهز (1,500) أفضل من ورشة (توفير ~1,000 بخلوص أقل).`,
         `ضبط الزوايا بعد التركيب بمسطرة وزوايا، وتوثيقه في التقرير.`,
         `تجربة اللف الكامل يمين وشمال ومشاهدة الخلوص.`]}
  ],
  tasks:[
    {t:`يختار العجل`, d:`قطر خارجي 406 مللي (400-8)، وكاوتش يستحمل 200 كجم، ويكتب المقاس بالظبط.`, out:`موديل ومصدر وسعر`},
    {t:`يحسب الأحمال على العجلة`, d:`490 نيوتن ساكن و1,472 عند 3 جي، ويختار الرولمان 6205 على المحور 25 مم.`, out:`حساب رولمان موثق`},
    {t:`يصمم التوجيه بأكرمان`, d:`الزاوية الداخلية 28 والخارجية 20.5، وذراع التوجيه 20.6 سم شاور على منتصف المحور الخلفي.`, out:`رسم أكرمان`},
    {t:`يحسب نصف قطر اللف`, d:`4.62 متر للعجلة الأمامية الخارجية، و4.77 لأقصى ركن ممسوح في الهيكل، وده الرقم اللي يهم لو بيركن جنب حيطة.`, out:`رقم مكتوب في التقرير`},
    {t:`يحدد الإضاءة`, d:`كشاف أمامي LED 12 فولت من 10 لـ 20 وات، ونور خلفي وعاكس، ويحسب التيار والسلك والفيوز.`, out:`جدول إضاءة`},
    {t:`يرسم مسار الأسلاك`, d:`من الفوانيس لحد لوحة التوزيع، ويسلمه لمحمود أبو السعود.`, out:`مخطط أسلاك الإضاءة`},
    {t:`يجهز مكان المغناطيس والحساس`, d:`فجوة 3 لـ 8 مللي مع نوران، على العجلة.`, out:`قاعدة حساس مثبتة`},
    {t:`يضبط الاستقامة ويختبر التوجيه`, d:`لفة كاملة يمين وشمال، ويقيس زوايا العجل.`, out:`جدول زوايا مقاسة`},
    {t:`ياخد تسعيرة`, d:`على العجل والمحاور والرف قبل الشراء.`, out:`تسعيرة مكتوبة`}
  ],
  code:[
    {file:'steering.py', note:`أكرمان ونصف قطر اللف وعمر الرولمان. غيّر TRACK أو WHEELBASE لو الأبعاد اتغيرت.`,
     code:`# steering.py - أكرمان والعجل والرولمان
import math

WHEELBASE = 1.50      # متر (قاعدة العجل)
TRACK     = 1.20      # متر (المسافة بين العجلتين)
DELTA_IN  = 28.0      # زاوية العجلة الداخلية
MASS      = 200.0
G         = 9.81
R_WHEEL   = 0.203
C_BEAR    = 14000.0   # حمل ديناميكي لرولمان 6205 (نيوتن)
P_BEAR    = 1400.0    # الحمل على الرولمان
STEER_RATIO = 6.0


def ackermann(delta_in_deg, w=TRACK, l=WHEELBASE):
    di = math.radians(delta_in_deg)
    cot_do = w / l + 1 / math.tan(di)
    return math.degrees(math.atan(1 / cot_do))


if __name__ == "__main__":
    do = ackermann(DELTA_IN)
    print("أكرمان: داخلية %.1f°  →  خارجية %.1f°" % (DELTA_IN, do))

    r_outer = WHEELBASE / math.tan(math.radians(do)) + TRACK / 2
    print("نصف قطر اللف (العجلة الخارجية) = %.2f م" % r_outer)
    print("أقصى ركن ممسوح ≈ %.2f م" % (r_outer + 0.15))

    arm = 0.206                      # ذراع التوجيه المختار
    travel = arm * math.sin(math.radians(DELTA_IN))
    print("ذراع التوجيه = %.1f سم  →  حركة الرف = %.1f سم عند %.0f°"
          % (arm * 100, travel * 100, DELTA_IN))

    print()
    load = MASS * G / 4
    print("حمل ساكن على العجلة = %.0f N" % load)
    print("عند 3 جي            = %.0f N" % (load * 3))

    rpm = (45 / 3.6) / R_WHEEL * 60 / (2 * math.pi)
    l10 = (C_BEAR / P_BEAR) ** 3 * 1e6 / (60 * rpm)
    print("سرعة العجلة عند 45 كم/س = %.0f لفة/د" % rpm)
    print("عمر الرولمان L10 = %.0f ساعة" % l10)

    f_hand = 0.10 * MASS * G / STEER_RATIO / 2
    print("قوة اليد على الطارة (بفرض 10%% من الوزن) = %.0f N" % f_hand)
`}
  ],
  files:[
    {n:'تقرير العجل والتوجيه', d:'5 صفحات + رسم A3 للمحور والتوجيه ومقطع الصرة'},
    {n:'رسم العجل والتوجيه', d:'تخطيط المحور وأكرمان وحامل الكشاف'},
    {n:'حسابات ومقايسة العجل والتوجيه', d:'إكسل بمعادلات حية'}
  ],
  links:[
    {label:'Python — تنزيل', url:'https://www.python.org/downloads/', note:'لتشغيل steering.py'},
    {label:'هندسة أكرمان', url:'https://en.wikipedia.org/wiki/Ackermann_steering_geometry', note:'المعادلة والرسم اللي في التقرير'},
    {label:'حساب عمر الرولمان', url:'https://en.wikipedia.org/wiki/Bearing_(mechanical)', note:'معادلة L10 الأساسية'},
    {label:'SolidWorks للطلبة', url:'https://www.solidworks.com/product/students', note:'لرسم المحور والتوجيه'}
  ],
  probs:[
    {q:'الدركسون فيه بوش والعربية مش ثابتة', a:'رف التوجيه. الجاهز بـ1500 تقديري، والورشة توفر حوالي 1000 بس خلوصها أقل دقة. التوصية الجاهز.'},
    {q:'العجل بيحك في الهيكل عند اللف الكامل', a:'راجع نصف قطر اللف الممسوح 4.77 م مقابل عرض الهيكل قبل اللحام.'},
    {q:'صوت من الرولمان', a:'ضبط التحميل المسبق (preload) والتركيب الصح.'},
    {q:'الكشاف ضعيف', a:'هبوط جهد في السلك. مقطع أكبر ومسار أقصر.'},
    {q:'حساس السرعة مش بيقرا', a:'الفجوة أكبر من 8 مللي أو المغناطيس مش مثبت. يتظبط مع نوران.'}
  ],
  coords:[
    {name:'نوران', id:'nouran', what:'مكان المغناطيس وحساس السرعة والفجوة.'},
    {name:'محمود أبو السعود', id:'abuelsaoud', what:'مسار أسلاك الإضاءة ولوحة التوزيع.'},
    {name:'يوسف هاني', id:'youssef', what:'قواعد المحور والتوجيه على الشاسيه.'},
    {name:'فتحي', id:'fathy', what:'ارتفاع العربية ونسبة نقل الحركة على نفس العجل.'}
  ]
}

];
