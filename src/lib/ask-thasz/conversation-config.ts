import { ServiceType } from "./types";

export const SERVICE_QUESTIONS: Record<ServiceType, any[]> = {
  "web_app_development": [
    {
      "id": "web_project_type",
      "serviceId": "web_app_development",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What type of web or app project do you need?",
        "ta": "உங்களுக்கு எந்த வகையான இணையதளம் அல்லது செயலி திட்டம் தேவை?",
        "si": "ඔබට අවශ්‍ය කුමන ආකාරයේ වෙබ් හෝ ඇප් ව්‍යාපෘතියක්ද?"
      },
      "options": [
        {
          "value": "business_website",
          "label": {
            "en": "Business Website",
            "ta": "வணிக இணையதளம் (Business Website)",
            "si": "ව්‍යාපාරික වෙබ් අඩවිය"
          }
        },
        {
          "value": "portfolio",
          "label": {
            "en": "Portfolio Website",
            "ta": "போர்ட்ஃபோலியோ (Portfolio)",
            "si": "පෝට්ෆෝලියෝ වෙබ් අඩවිය"
          }
        },
        {
          "value": "ecommerce",
          "label": {
            "en": "E-Commerce Store",
            "ta": "இ-காமர்ஸ் ஆன்லைன் ஸ்டோர்",
            "si": "E-Commerce ඔන්ලයින් ස්ටෝර්"
          }
        },
        {
          "value": "academy_org",
          "label": {
            "en": "Academy / Organization",
            "ta": "கல்வி நிறுவனம் / அகாடமி",
            "si": "අධ්‍යාපන ආයතන / සංවිධාන"
          }
        },
        {
          "value": "web_application",
          "label": {
            "en": "Web Application / SaaS",
            "ta": "இணைய செயலி (Web Application)",
            "si": "වෙබ් ඇප්ලිකේෂන් / SaaS"
          }
        },
        {
          "value": "mobile_app",
          "label": {
            "en": "Mobile App (iOS / Android)",
            "ta": "மொபைல் ஆப் (Mobile App)",
            "si": "මොබයිල් ඇප් (iOS / Android)"
          }
        },
        {
          "value": "landing_page",
          "label": {
            "en": "Landing Page",
            "ta": "லேண்டிங் பேஜ் (Landing Page)",
            "si": "ලෑන්ඩින් පේජ්"
          }
        },
        {
          "value": "other_web",
          "label": {
            "en": "Other Custom Project",
            "ta": "மற்றவை",
            "si": "වෙනත් විශේෂිත ව්‍යාපෘති"
          }
        }
      ]
    },
    {
      "id": "web_nature",
      "serviceId": "web_app_development",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "Is this a brand new project or a redesign of an existing site?",
        "ta": "இது புதிய திட்டமா அல்லது நிலவும் தளத்தை மாற்றி அமைப்பதா?",
        "si": "මෙය මුල සිට කරන නව ව්‍යාපෘතියක්ද නැතහොත් පවතින එකක් වෙනස් කිරීමක්ද?"
      },
      "options": [
        {
          "value": "new_project",
          "label": {
            "en": "Brand New Project",
            "ta": "புதிய திட்டம்",
            "si": "මුල සිට කෙරෙන නව ව්‍යාපෘතියක්"
          }
        },
        {
          "value": "redesign",
          "label": {
            "en": "Redesign Existing Site",
            "ta": "மறுவடிவமைப்பு (Redesign)",
            "si": "පවතින වෙබ් අඩවියක් වෙනස් කිරීම"
          }
        },
        {
          "value": "maintenance",
          "label": {
            "en": "Maintenance & Enhancements",
            "ta": "பராமரிப்பு மற்றும் மேம்பாடு",
            "si": "නඩත්තු සහ වැඩිදියුණු කිරීම්"
          }
        }
      ]
    },
    {
      "id": "web_page_count",
      "serviceId": "web_app_development",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "Estimated number of pages or screens needed?",
        "ta": "தேவையான பக்கங்கள் அல்லது திரைகளின் எண்ணிக்கை?",
        "si": "අවශ්‍ය පිටු හෝ ස්ක්‍රීන් ප්‍රමාණය කොපමණද?"
      },
      "options": [
        {
          "value": "single_page",
          "label": {
            "en": "1 Page (Single Page)",
            "ta": "1 பக்கம் (Single Page)",
            "si": "1 පිටුවක් පමණි"
          }
        },
        {
          "value": "2_5_pages",
          "label": {
            "en": "2 - 5 Pages",
            "ta": "2 - 5 பக்கங்கள்",
            "si": "පිටු 2 - 5"
          }
        },
        {
          "value": "6_10_pages",
          "label": {
            "en": "6 - 10 Pages",
            "ta": "6 - 10 பக்கங்கள்",
            "si": "පිටු 6 - 10"
          }
        },
        {
          "value": "10_plus_pages",
          "label": {
            "en": "10+ Pages / Complex App",
            "ta": "10+ பக்கங்கள் / பெரிய செயலி",
            "si": "පිටු 10 කට වැඩි / සංකීර්ණ ඇප්"
          }
        }
      ]
    },
    {
      "id": "web_features",
      "serviceId": "web_app_development",
      "type": "multi_choice",
      "required": false,
      "question": {
        "en": "What key features will your website or app require?",
        "ta": "உங்கள் தளத்திற்கு என்ன முக்கிய அம்சங்கள் தேவை?",
        "si": "ඔබේ වෙබ් අඩවියට අවශ්‍ය ප්‍රධාන විශේෂාංග මොනවාද?"
      },
      "options": [
        {
          "value": "auth",
          "label": {
            "en": "User Accounts & Login",
            "ta": "பயனர் கணக்குகள் (Login)",
            "si": "පරිශීලක ගිණුම් (Login)"
          }
        },
        {
          "value": "payment",
          "label": {
            "en": "Online Payments (Stripe/PayHere)",
            "ta": "ஆன்லைன் பணம் செலுத்துதல்",
            "si": "ඔන්ලයින් ගෙවීම් (Stripe/PayHere)"
          }
        },
        {
          "value": "admin_panel",
          "label": {
            "en": "Admin Dashboard",
            "ta": "நிர்வாகக் குழு (Admin Panel)",
            "si": "ඇඩ්මින් ඩෑෂ්බෝඩ්"
          }
        },
        {
          "value": "cms",
          "label": {
            "en": "Content Management (CMS)",
            "ta": "உள்ளடக்க நிர்வாகம் (CMS)",
            "si": "අන්තර්ගත කළමනාකරණය (CMS)"
          }
        },
        {
          "value": "i18n",
          "label": {
            "en": "Multilingual Support",
            "ta": "பல்மொழி ஆதரவு (Multilingual)",
            "si": "බහු භාෂා සහාය"
          }
        },
        {
          "value": "api_integration",
          "label": {
            "en": "Third-party API Integration",
            "ta": "மூன்றாம் தரப்பு API இணைப்பு",
            "si": "API සම්බන්ධතාවන්"
          }
        }
      ]
    },
    {
      "id": "web_domain_hosting",
      "serviceId": "web_app_development",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "Do you already have a Domain & Hosting setup?",
        "ta": "உங்களிடம் Domain மற்றும் Hosting ஏற்கனவே உள்ளதா?",
        "si": "ඔබ සතුව Domain සහ Hosting දැනටමත් තිබේද?"
      },
      "options": [
        {
          "value": "both_ready",
          "label": {
            "en": "Yes, both ready",
            "ta": "ஆம், இரண்டும் உள்ளது",
            "si": "ඔව්, දෙකම ඇත"
          }
        },
        {
          "value": "domain_only",
          "label": {
            "en": "Domain only",
            "ta": "Domain மட்டும் உள்ளது",
            "si": "Domain එක පමණක් ඇත"
          }
        },
        {
          "value": "none_need_guidance",
          "label": {
            "en": "No, need setup assistance",
            "ta": "இல்லை, உதவி தேவை",
            "si": "නැත, සහාය අවශ්‍යයි"
          }
        }
      ]
    },
    {
      "id": "web_reference_url",
      "serviceId": "web_app_development",
      "type": "url",
      "required": false,
      "question": {
        "en": "Do you have any reference website links or design examples?",
        "ta": "உங்களிடம் ஏதேனும் மாதிரி இணையதள முகவரிகள் உள்ளனவா?",
        "si": "ආදර්ශ වෙබ් අඩවි ලිපින (URL) තිබේද?"
      },
      "placeholder": {
        "en": "https://example.com",
        "ta": "https://example.com",
        "si": "https://example.com"
      }
    },
    {
      "id": "web_deadline",
      "serviceId": "web_app_development",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "What is your target completion timeframe?",
        "ta": "திட்டத்தை முடிக்க விரும்பும் கால அவகாசம்?",
        "si": "ව්‍යාපෘතිය අවසන් කිරීමට බලාපොරොත්තු වන කාලය?"
      },
      "options": [
        {
          "value": "urgent",
          "label": {
            "en": "Urgent (Within 1-2 Weeks)",
            "ta": "அவசரம் (1-2 வாரங்களுக்குள்)",
            "si": "ඉක්මන් (සති 1-2 ඇතුළත)"
          }
        },
        {
          "value": "standard",
          "label": {
            "en": "Standard (3-4 Weeks)",
            "ta": "சாதாரண (3-4 வாரங்கள்)",
            "si": "සාමාන්‍ය (සති 3-4)"
          }
        },
        {
          "value": "flexible",
          "label": {
            "en": "Flexible (1-2 Months)",
            "ta": "பொறுமையாக (1-2 மாதங்கள்)",
            "si": "මාස 1-2 ඇතුළත"
          }
        }
      ]
    },
    {
      "id": "web_budget",
      "serviceId": "web_app_development",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated budget range for this development project?",
        "ta": "இந்த திட்டத்திற்கான மதிப்பிடப்பட்ட வரவு செலவு (Budget)?",
        "si": "මෙම ව්‍යාපෘතිය සඳහා ඇස්තමේන්තුගත අයවැය (Budget)?"
      },
      "options": [
        {
          "value": "under_30k",
          "label": {
            "en": "Under LKR 35,000 (~$110)",
            "ta": "LKR 35,000 க்குள்",
            "si": "රු. 35,000 ට අඩු"
          }
        },
        {
          "value": "35k_75k",
          "label": {
            "en": "LKR 35,000 - 75,000",
            "ta": "LKR 35,000 - 75,000",
            "si": "රු. 35,000 - 75,000"
          }
        },
        {
          "value": "75k_150k",
          "label": {
            "en": "LKR 75,000 - 150,000",
            "ta": "LKR 75,000 - 150,000",
            "si": "රු. 75,000 - 150,000"
          }
        },
        {
          "value": "150k_plus",
          "label": {
            "en": "LKR 150,000+ (~$500+)",
            "ta": "LKR 150,000 க்கு மேல்",
            "si": "රු. 150,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "graphic_design": [
    {
      "id": "design_type",
      "serviceId": "graphic_design",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What type of graphic design work do you need?",
        "ta": "உங்களுக்கு என்ன வகையான கிராபிக் டிசைன் வேலை தேவை?",
        "si": "ඔබට අවශ්‍ය කුමන ආකාරයේ ග්‍රැෆික් ඩිසයින් සේවාවක්ද?"
      },
      "options": [
        {
          "value": "logo",
          "label": {
            "en": "Logo Design",
            "ta": "லோகோ வடிவமைப்பு (Logo)",
            "si": "Logo නිර්මාණය"
          }
        },
        {
          "value": "branding",
          "label": {
            "en": "Complete Brand Identity",
            "ta": "முழு பிராண்டிங் (Branding)",
            "si": "සම්පූර්ණ Branding"
          }
        },
        {
          "value": "social_posts",
          "label": {
            "en": "Social Media Graphics",
            "ta": "சமூக ஊடக போஸ்டர்கள்",
            "si": "Social Media Graphics"
          }
        },
        {
          "value": "banner_poster",
          "label": {
            "en": "Banner / Poster / Flyer",
            "ta": "பேனர் / போஸ்டர் / பிளையர்",
            "si": "Banner / Poster / Flyer"
          }
        },
        {
          "value": "business_card",
          "label": {
            "en": "Business Card / Stationery",
            "ta": "விசிட்டிங் கார்டு",
            "si": "Business Card"
          }
        },
        {
          "value": "photo_editing",
          "label": {
            "en": "Photo Manipulation & Editing",
            "ta": "புகைப்பட எடிட்டிங்",
            "si": "Photo Editing"
          }
        },
        {
          "value": "other_design",
          "label": {
            "en": "Other Custom Artwork",
            "ta": "மற்றவை",
            "si": "වෙනත් මෝස්තර"
          }
        }
      ]
    },
    {
      "id": "design_quantity",
      "serviceId": "graphic_design",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "How many designs or revisions are required?",
        "ta": "எத்தனை டிசைன்கள் அல்லது வடிவங்கள் தேவை?",
        "si": "මෝස්තර ප්‍රමාණය කොපමණද?"
      },
      "options": [
        {
          "value": "single",
          "label": {
            "en": "1 Design Concept",
            "ta": "1 வடிவமைப்பு",
            "si": "මෝස්තර 1ක් පමණි"
          }
        },
        {
          "value": "bundle_3_5",
          "label": {
            "en": "3 - 5 Designs / Pack",
            "ta": "3 - 5 வடிவமைப்புகள்",
            "si": "මෝස්තර 3 - 5ක්"
          }
        },
        {
          "value": "monthly_package",
          "label": {
            "en": "Monthly Continuous Pack",
            "ta": "மாதாந்திர தொகுப்பு",
            "si": "මාසික මෝස්තර එකතුවක්"
          }
        }
      ]
    },
    {
      "id": "design_reference_url",
      "serviceId": "graphic_design",
      "type": "url",
      "required": false,
      "question": {
        "en": "Do you have any reference links or style inspiration?",
        "ta": "உங்களுக்கு பிடித்த மாதிரி டிசைன் முகவரிகள் உள்ளதா?",
        "si": "ආදර්ශ ඩිසයින් ලිපින (Reference link) තිබේද?"
      }
    },
    {
      "id": "design_deadline",
      "serviceId": "graphic_design",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "When do you need the final design files?",
        "ta": "இறுதி கோப்புகள் எப்போது தேவை?",
        "si": "නිමවූ ෆයිල් ලබාගත යුතු දිනය?"
      },
      "options": [
        {
          "value": "24_48_hours",
          "label": {
            "en": "Express (24 - 48 Hours)",
            "ta": "விரைவாக (24-48 மணிநேரம்)",
            "si": "ඉක්මන් (පැය 24-48)"
          }
        },
        {
          "value": "3_5_days",
          "label": {
            "en": "3 - 5 Days",
            "ta": "3 - 5 நாட்கள்",
            "si": "දින 3 - 5 ඇතුළත"
          }
        },
        {
          "value": "1_week",
          "label": {
            "en": "1 Week+",
            "ta": "1 வாரம்+",
            "si": "සතියක් ඇතුළත"
          }
        }
      ]
    },
    {
      "id": "design_budget",
      "serviceId": "graphic_design",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated budget for graphic design?",
        "ta": "டிசைனிங்கிற்கான மதிப்பிடப்பட்ட வரவு செலவு?",
        "si": "ඩිසයින් සඳහා ඇස්තමේන්තුගත අයවැය?"
      },
      "options": [
        {
          "value": "under_10k",
          "label": {
            "en": "Under LKR 10,000",
            "ta": "LKR 10,000 க்குள்",
            "si": "රු. 10,000 ට අඩු"
          }
        },
        {
          "value": "10k_25k",
          "label": {
            "en": "LKR 10,000 - 25,000",
            "ta": "LKR 10,000 - 25,000",
            "si": "රු. 10,000 - 25,000"
          }
        },
        {
          "value": "25k_50k",
          "label": {
            "en": "LKR 25,000 - 50,000",
            "ta": "LKR 25,000 - 50,000",
            "si": "රු. 25,000 - 50,000"
          }
        },
        {
          "value": "50k_plus",
          "label": {
            "en": "LKR 50,000+",
            "ta": "LKR 50,000 க்கு மேல்",
            "si": "රු. 50,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "video_editing": [
    {
      "id": "video_type",
      "serviceId": "video_editing",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What type of video project are you planning?",
        "ta": "நீங்கள் என்ன வகையான வீடியோ எடிட்டிங் செய்ய விரும்புகிறீர்கள்?",
        "si": "ඔබට අවශ්‍ය වීඩියෝ සංස්කරණ වර්ගය කුමක්ද?"
      },
      "options": [
        {
          "value": "reels_shorts",
          "label": {
            "en": "Instagram Reels / TikTok / Shorts",
            "ta": "ரீல்ஸ் / டிக்டாக் / ஷார்ட்ஸ்",
            "si": "Reels / TikTok / Shorts"
          }
        },
        {
          "value": "youtube",
          "label": {
            "en": "YouTube Long-form Video",
            "ta": "YouTube வீடியோக்கள்",
            "si": "YouTube දීර්ඝ වීඩියෝ"
          }
        },
        {
          "value": "ad_promo",
          "label": {
            "en": "Commercial Promo / Ad Video",
            "ta": "விளம்பர வீடியோ (Ad Promo)",
            "si": "වෙළඳ දැන්වීම් වීඩියෝ"
          }
        },
        {
          "value": "event",
          "label": {
            "en": "Event / Wedding Highlight",
            "ta": "நிகழ்ச்சி ஹைலைட்ஸ் (Event)",
            "si": "උත්සව වීඩියෝ සංස්කරණය"
          }
        },
        {
          "value": "corporate",
          "label": {
            "en": "Corporate / Business Video",
            "ta": "நிறுவன வீடியோ (Corporate)",
            "si": "ආයතනික වීඩියෝ"
          }
        },
        {
          "value": "other_video",
          "label": {
            "en": "Other Custom Video",
            "ta": "மற்றவை",
            "si": "වෙනත් වීඩියෝ"
          }
        }
      ]
    },
    {
      "id": "video_duration",
      "serviceId": "video_editing",
      "type": "single_choice",
      "required": false,
      "question": {
        "en": "What is the expected final duration of the video?",
        "ta": "வீடியோவின் எதிர்பார்க்கப்படும் இறுதி நேரம் எவ்வளவு?",
        "si": "වීඩියෝවේ අවසාන ධාවන කාලය කොපමණද?"
      },
      "options": [
        {
          "value": "under_60s",
          "label": {
            "en": "Under 60 Seconds (Short)",
            "ta": "60 வினாடிகளுக்குள்",
            "si": "තත්පර 60ට අඩු"
          }
        },
        {
          "value": "1_5_mins",
          "label": {
            "en": "1 - 5 Minutes",
            "ta": "1 - 5 நிமிடங்கள்",
            "si": "මිනිත්තු 1 - 5"
          }
        },
        {
          "value": "5_15_mins",
          "label": {
            "en": "5 - 15 Minutes",
            "ta": "5 - 15 நிமிடங்கள்",
            "si": "මිනිත්තු 5 - 15"
          }
        },
        {
          "value": "15_plus_mins",
          "label": {
            "en": "15+ Minutes",
            "ta": "15 நிமிடங்களுக்கு மேல்",
            "si": "මිනිත්තු 15ට වැඩි"
          }
        }
      ]
    },
    {
      "id": "video_extras",
      "serviceId": "video_editing",
      "type": "multi_choice",
      "required": false,
      "question": {
        "en": "Do you require captions, motion graphics, or sound design?",
        "ta": "உங்களுக்கு சப்டைட்டில்கள் அல்லது மோஷன் கிராபிக்ஸ் தேவையா?",
        "si": "Subtitles, Motion graphics හෝ Sound effects අවශ්‍යද?"
      },
      "options": [
        {
          "value": "subtitles",
          "label": {
            "en": "Subtitles / Captions",
            "ta": "சப்டைட்டில்கள் (Subtitles)",
            "si": "Subtitles / Captions"
          }
        },
        {
          "value": "motion_graphics",
          "label": {
            "en": "2D/3D Motion Graphics",
            "ta": "மோஷன் கிராபிக்ஸ்",
            "si": "2D/3D Motion Graphics"
          }
        },
        {
          "value": "sound_design",
          "label": {
            "en": "Sound Design & Audio Cleaning",
            "ta": "ஒலி எடிட்டிங் & SFX",
            "si": "Sound Design & Audio Cleaning"
          }
        },
        {
          "value": "color_grading",
          "label": {
            "en": "Cinematic Color Grading",
            "ta": "கலர் கிரேடிங் (Color Grading)",
            "si": "Cinematic Color Grading"
          }
        }
      ]
    },
    {
      "id": "video_budget",
      "serviceId": "video_editing",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated video editing budget?",
        "ta": "வீடியோ எடிட்டிங்கிற்கான வரவு செலவு?",
        "si": "වීඩියෝ සංස්කරණය සඳහා අයවැය?"
      },
      "options": [
        {
          "value": "under_15k",
          "label": {
            "en": "Under LKR 15,000",
            "ta": "LKR 15,000 க்குள்",
            "si": "රු. 15,000 ට අඩු"
          }
        },
        {
          "value": "15k_35k",
          "label": {
            "en": "LKR 15,000 - 35,000",
            "ta": "LKR 15,000 - 35,000",
            "si": "රු. 15,000 - 35,000"
          }
        },
        {
          "value": "35k_80k",
          "label": {
            "en": "LKR 35,000 - 80,000",
            "ta": "LKR 35,000 - 80,000",
            "si": "රු. 35,000 - 80,000"
          }
        },
        {
          "value": "80k_plus",
          "label": {
            "en": "LKR 80,000+",
            "ta": "LKR 80,000 க்கு மேல்",
            "si": "රු. 80,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "social_media_marketing": [
    {
      "id": "smm_platforms",
      "serviceId": "social_media_marketing",
      "type": "multi_choice",
      "required": true,
      "question": {
        "en": "Which platforms do you want to target?",
        "ta": "எந்த சமூக ஊடக தளங்களில் கவனம் செலுத்த விரும்புகிறீர்கள்?",
        "si": "ඔබේ ප්‍රචාරණ සඳහා භාවිතා කිරීමට අවශ්‍ය සමාජ මාධ්‍ය මොනවාද?"
      },
      "options": [
        {
          "value": "facebook",
          "label": {
            "en": "Facebook",
            "ta": "ஃபேஸ்புக் (Facebook)",
            "si": "Facebook"
          }
        },
        {
          "value": "instagram",
          "label": {
            "en": "Instagram",
            "ta": "இன்ஸ்டாகிராம் (Instagram)",
            "si": "Instagram"
          }
        },
        {
          "value": "tiktok",
          "label": {
            "en": "TikTok",
            "ta": "டிக்டாக் (TikTok)",
            "si": "TikTok"
          }
        },
        {
          "value": "youtube",
          "label": {
            "en": "YouTube Ads",
            "ta": "யூடியூப் (YouTube)",
            "si": "YouTube"
          }
        },
        {
          "value": "google_ads",
          "label": {
            "en": "Google Search Ads",
            "ta": "கூகுள் விளம்பரங்கள் (Google Ads)",
            "si": "Google Search Ads"
          }
        }
      ]
    },
    {
      "id": "smm_objective",
      "serviceId": "social_media_marketing",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What is your main marketing goal?",
        "ta": "உங்கள் பிரதான சந்தைப்படுத்தல் இலக்கு என்ன?",
        "si": "ඔබේ ප්‍රධාන අලෙවිකරණ ඉලක්කය කුමක්ද?"
      },
      "options": [
        {
          "value": "leads",
          "label": {
            "en": "Generate Customer Leads",
            "ta": "வாடிக்கையாளர் தொடர்புகளைப் பெறுதல் (Leads)",
            "si": "පාරිභෝගික සම්බන්ධතා ලබාගැනීම"
          }
        },
        {
          "value": "sales",
          "label": {
            "en": "Increase Direct Sales",
            "ta": "விற்பனையை அதிகரித்தல்",
            "si": "විකුණුම් වැඩි කරගැනීම"
          }
        },
        {
          "value": "awareness",
          "label": {
            "en": "Brand Awareness & Followers",
            "ta": "பிராண்ட் பிரபலம் & ஃபாலோவர்ஸ்",
            "si": "Brand එක ප්‍රසිද්ධ කිරීම"
          }
        },
        {
          "value": "traffic",
          "label": {
            "en": "Website Traffic",
            "ta": "இணையதள வருகையாளர்கள்",
            "si": "වෙබ් අඩවියට පැමිණෙන්නන් වැඩි කිරීම"
          }
        }
      ]
    },
    {
      "id": "smm_budget",
      "serviceId": "social_media_marketing",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Monthly marketing service budget?",
        "ta": "மாதாந்திர சந்தைப்படுத்தல் வரவு செலவு?",
        "si": "මාසික අලෙවිකරණ අයවැය?"
      },
      "options": [
        {
          "value": "under_25k",
          "label": {
            "en": "Under LKR 25,000 / mo",
            "ta": "LKR 25,000 க்குள் / மாதம்",
            "si": "මාසිකව රු. 25,000 ට අඩු"
          }
        },
        {
          "value": "25k_60k",
          "label": {
            "en": "LKR 25,000 - 60,000 / mo",
            "ta": "LKR 25,000 - 60,000 / மாதம்",
            "si": "මාසිකව රු. 25,000 - 60,000"
          }
        },
        {
          "value": "60k_120k",
          "label": {
            "en": "LKR 60,000 - 120,000 / mo",
            "ta": "LKR 60,000 - 120,000 / மாதம்",
            "si": "මාසිකව රු. 60,000 - 120,000"
          }
        },
        {
          "value": "120k_plus",
          "label": {
            "en": "LKR 120,000+ / mo",
            "ta": "LKR 120,000 க்கு மேல்",
            "si": "මාසිකව රු. 120,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "ai_automation": [
    {
      "id": "ai_type",
      "serviceId": "ai_automation",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What type of AI tool or automation system do you require?",
        "ta": "உங்களுக்கு என்ன வகையான AI கருவி அல்லது தானியங்கி அமைப்பு தேவை?",
        "si": "ඔබට අවශ්‍ය කුමන ආකාරයේ AI හෝ ස්වයංක්‍රීය පද්ධතියක්ද?"
      },
      "options": [
        {
          "value": "chatbot",
          "label": {
            "en": "AI Website Chatbot / Assistant",
            "ta": "AI சாட்பாட் (Website Chatbot)",
            "si": "AI වෙබ් අඩවි Chatbot"
          }
        },
        {
          "value": "whatsapp_bot",
          "label": {
            "en": "WhatsApp Automation Bot",
            "ta": "வாட்ஸ்அப் தானியங்கி பாட்",
            "si": "WhatsApp ස්වයංක්‍රීය Bot"
          }
        },
        {
          "value": "content_ai",
          "label": {
            "en": "Content & Copywriting Generator",
            "ta": "AI உள்ளடக்க உருவாக்கி",
            "si": "AI ලිපි / අන්තර්ගත සකසනය"
          }
        },
        {
          "value": "workflow_auto",
          "label": {
            "en": "Business Workflow Automation",
            "ta": "வணிக பணிமுறை தானியக்கம்",
            "si": "ව්‍යාපාරික ස්වයංක්‍රීය පද්ධති"
          }
        },
        {
          "value": "custom_ai",
          "label": {
            "en": "Custom AI Model Integration",
            "ta": "பிரத்யேக AI இணைப்பு (Custom AI)",
            "si": "විශේෂිත AI සම්බන්ධතාවන්"
          }
        }
      ]
    },
    {
      "id": "ai_process_desc",
      "serviceId": "ai_automation",
      "type": "long_text",
      "required": false,
      "question": {
        "en": "Briefly describe your current manual process that needs AI automation.",
        "ta": "தானியங்கியாக்கப்பட வேண்டிய தற்போதைய செயல்பாட்டை சுருக்கமாக விளக்கவும்.",
        "si": "ස්වයංක්‍රීය කළ යුතු පවතින කාර්යය කෙටියෙන් විස්තර කරන්න."
      },
      "placeholder": {
        "en": "e.g., We answer customer messages manually on WhatsApp and collect leads in Excel...",
        "ta": "எ.கா: வாடிக்கையாளர் செய்திகளுக்கு கையால் பதிலளித்து எக்செலில் சேமிக்கிறோம்...",
        "si": "උදා: පාරිභෝගික පණිවිඩ වලට අප විසින්ම පිළිතුරු දී Excel වලට තොරතුරු ඇතුළත් කරයි..."
      }
    },
    {
      "id": "ai_budget",
      "serviceId": "ai_automation",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated budget for AI implementation?",
        "ta": "AI செயலாக்கத்திற்கான மதிப்பிடப்பட்ட வரவு செலவு?",
        "si": "AI පද්ධතිය සඳහා ඇස්තමේන්තුගත අයවැය?"
      },
      "options": [
        {
          "value": "under_40k",
          "label": {
            "en": "Under LKR 40,000",
            "ta": "LKR 40,000 க்குள்",
            "si": "රු. 40,000 ට අඩු"
          }
        },
        {
          "value": "40k_90k",
          "label": {
            "en": "LKR 40,000 - 90,000",
            "ta": "LKR 40,000 - 90,000",
            "si": "රු. 40,000 - 90,000"
          }
        },
        {
          "value": "90k_200k",
          "label": {
            "en": "LKR 90,000 - 200,000",
            "ta": "LKR 90,000 - 200,000",
            "si": "රු. 90,000 - 200,000"
          }
        },
        {
          "value": "200k_plus",
          "label": {
            "en": "LKR 200,000+",
            "ta": "LKR 200,000 க்கு மேல்",
            "si": "රු. 200,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "robotics_innovation": [
    {
      "id": "robotics_type",
      "serviceId": "robotics_innovation",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What kind of hardware or robotics project is this?",
        "ta": "இது என்ன வகையான ஹார்டுவேர் அல்லது ரோபாட்டிக்ஸ் திட்டம்?",
        "si": "මෙය කුමන ආකාරයේ රොබෝ තාක්ෂණික හෝ හාඩ්වෙයාර් ව්‍යාපෘතියක්ද?"
      },
      "options": [
        {
          "value": "school_uni",
          "label": {
            "en": "School / University Project",
            "ta": "பள்ளி / பல்கலைக்கழக திட்டம்",
            "si": "පාසල් / විශ්වවිද්‍යාල ව්‍යාපෘති"
          }
        },
        {
          "value": "competition",
          "label": {
            "en": "Tech Competition Build",
            "ta": "போட்டிக்கான ரோபோட்",
            "si": "තාක්ෂණික තරඟ සඳහා නිර්මාණ"
          }
        },
        {
          "value": "arduino_iot",
          "label": {
            "en": "Arduino / ESP32 / IoT Prototype",
            "ta": "Arduino / IoT சிஸ்டம்",
            "si": "Arduino / ESP32 / IoT පද්ධති"
          }
        },
        {
          "value": "industrial_auto",
          "label": {
            "en": "Automation System / Sensor Node",
            "ta": "தொழில்துறை தானியங்கி சிஸ்டம்",
            "si": "කර්මාන්ත ස්වයංක්‍රීයකරණය"
          }
        },
        {
          "value": "other_robotics",
          "label": {
            "en": "Other Innovation",
            "ta": "மற்றவை",
            "si": "වෙනත් තාක්ෂණික නිර්මාණ"
          }
        }
      ]
    },
    {
      "id": "robotics_hardware_needed",
      "serviceId": "robotics_innovation",
      "type": "multi_choice",
      "required": false,
      "question": {
        "en": "What hardware components or assistance do you need?",
        "ta": "உங்களுக்கு என்ன ஹார்டுவேர் பாகங்கள் அல்லது உதவி தேவை?",
        "si": "අවශ්‍ය හාඩ්වෙයාර් කොටස් මොනවාද?"
      },
      "options": [
        {
          "value": "circuit_design",
          "label": {
            "en": "Circuit Design & Wiring",
            "ta": "சர்க்யூட் வடிவமைப்பு",
            "si": "Circuit design සහ Wiring"
          }
        },
        {
          "value": "code_cpp",
          "label": {
            "en": "Microcontroller C++ Coding",
            "ta": "C++ புரோகிராமிங்",
            "si": "Microcontroller C++ coding"
          }
        },
        {
          "value": "sensors_motors",
          "label": {
            "en": "Sensors, Actuators & Motors",
            "ta": "சென்சார்கள் & மோட்டார்கள்",
            "si": "Sensors සහ Motors"
          }
        },
        {
          "value": "documentation",
          "label": {
            "en": "Full Project Report & Diagram",
            "ta": "அறிக்கை & வரைபடம் (Report)",
            "si": "Project Report සහ Diagrams"
          }
        }
      ]
    },
    {
      "id": "robotics_budget",
      "serviceId": "robotics_innovation",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated budget for hardware build?",
        "ta": "ஹார்டுவேர் திட்டத்திற்கான வரவு செலவு?",
        "si": "හාඩ්වෙයාර් නිර්මාණය සඳහා අයවැය?"
      },
      "options": [
        {
          "value": "under_20k",
          "label": {
            "en": "Under LKR 20,000",
            "ta": "LKR 20,000 க்குள்",
            "si": "රු. 20,000 ට අඩු"
          }
        },
        {
          "value": "20k_50k",
          "label": {
            "en": "LKR 20,000 - 50,000",
            "ta": "LKR 20,000 - 50,000",
            "si": "රු. 20,000 - 50,000"
          }
        },
        {
          "value": "50k_120k",
          "label": {
            "en": "LKR 50,000 - 120,000",
            "ta": "LKR 50,000 - 120,000",
            "si": "රු. 50,000 - 120,000"
          }
        },
        {
          "value": "120k_plus",
          "label": {
            "en": "LKR 120,000+",
            "ta": "LKR 120,000 க்கு மேல்",
            "si": "රු. 120,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "pc_custom_setup": [
    {
      "id": "pc_type",
      "serviceId": "pc_custom_setup",
      "type": "single_choice",
      "required": true,
      "question": {
        "en": "What type of PC setup are you looking for?",
        "ta": "நீங்கள் என்ன வகையான பிசி அமைப்பை தேடுகிறீர்கள்?",
        "si": "ඔබට අවශ්‍ය පරිගණක සැකසුම කුමක්ද?"
      },
      "options": [
        {
          "value": "gaming",
          "label": {
            "en": "Gaming PC Build",
            "ta": "கேமிங் பிசி (Gaming PC)",
            "si": "Gaming PC එකක්"
          }
        },
        {
          "value": "editing",
          "label": {
            "en": "Video Editing & 3D Workstation",
            "ta": "வீடியோ எடிட்டிங் / 3D பிசி",
            "si": "Video Editing / 3D Workstation"
          }
        },
        {
          "value": "programming_ai",
          "label": {
            "en": "Programming & AI Rig",
            "ta": "புரோகிராமிங் & AI பிசி",
            "si": "Programming & AI Rig"
          }
        },
        {
          "value": "office",
          "label": {
            "en": "Home / Office PC",
            "ta": "அலுவலக பிசி",
            "si": "Home / Office PC"
          }
        },
        {
          "value": "upgrade_repair",
          "label": {
            "en": "Upgrade Existing PC / Repair",
            "ta": "பிசி அப்கிரேட் / பழுதுபார்த்தல்",
            "si": "පවතින PC එකක් Upgrade කිරීම"
          }
        }
      ]
    },
    {
      "id": "pc_budget",
      "serviceId": "pc_custom_setup",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Total estimated budget for PC setup?",
        "ta": "பிசிக்கான மொத்த வரவு செலவு?",
        "si": "පරිගණකය සඳහා සමස්ත අයවැය?"
      },
      "options": [
        {
          "value": "under_100k",
          "label": {
            "en": "Under LKR 120,000",
            "ta": "LKR 120,000 க்குள்",
            "si": "රු. 120,000 ට අඩු"
          }
        },
        {
          "value": "120k_250k",
          "label": {
            "en": "LKR 120,000 - 250,000",
            "ta": "LKR 120,000 - 250,000",
            "si": "රු. 120,000 - 250,000"
          }
        },
        {
          "value": "250k_450k",
          "label": {
            "en": "LKR 250,000 - 450,000",
            "ta": "LKR 250,000 - 450,000",
            "si": "රු. 250,000 - 450,000"
          }
        },
        {
          "value": "450k_plus",
          "label": {
            "en": "LKR 450,000+ (High End)",
            "ta": "LKR 450,000 க்கு மேல்",
            "si": "රු. 450,000 ට වැඩි"
          }
        }
      ]
    }
  ],
  "other": [
    {
      "id": "other_service_name",
      "serviceId": "other",
      "type": "text",
      "required": true,
      "question": {
        "en": "What specific service or assistance do you need?",
        "ta": "உங்களுக்கு என்ன சேவை அல்லது உதவி தேவை?",
        "si": "ඔබට අවශ්‍ය විශේෂිත සේවාව කුමක්ද?"
      },
      "placeholder": {
        "en": "e.g., Software consultation, network setup...",
        "ta": "எ.கா: சாப்ட்வேர் ஆலோசனைகள்...",
        "si": "උදා: මෘදුකාංග උපදෙස්, ජාල සැකසුම්..."
      }
    },
    {
      "id": "other_desc",
      "serviceId": "other",
      "type": "long_text",
      "required": true,
      "question": {
        "en": "Please describe your project requirement in detail.",
        "ta": "உங்கள் தேவையை விரிவாக விளக்கவும்.",
        "si": "ඔබේ අවශ්‍යතාවය විස්තරාත්මකව සඳහන් කරන්න."
      },
      "placeholder": {
        "en": "Provide any additional details or requirements...",
        "ta": "கூடுதல் விவரங்களைக் குறிப்பிடவும்...",
        "si": "අමතර විස්තර සටහන් කරන්න..."
      }
    },
    {
      "id": "other_budget",
      "serviceId": "other",
      "type": "budget_range",
      "required": true,
      "question": {
        "en": "Estimated budget range?",
        "ta": "மதிப்பிடப்பட்ட வரவு செலவு?",
        "si": "ඇස්තමේන්තුගත අයවැය?"
      },
      "options": [
        {
          "value": "under_25k",
          "label": {
            "en": "Under LKR 25,000",
            "ta": "LKR 25,000 க்குள்",
            "si": "රු. 25,000 ට අඩු"
          }
        },
        {
          "value": "25k_75k",
          "label": {
            "en": "LKR 25,000 - 75,000",
            "ta": "LKR 25,000 - 75,000",
            "si": "රු. 25,000 - 75,000"
          }
        },
        {
          "value": "75k_plus",
          "label": {
            "en": "LKR 75,000+",
            "ta": "LKR 75,000 க்கு மேல்",
            "si": "රු. 75,000 ට වැඩි"
          }
        }
      ]
    }
  ]
};
