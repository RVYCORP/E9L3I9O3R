// Using a flat key structure for simplicity
// This allows for easy lookup like `translations[key][language]`
export const translations: Record<string, Record<string, string>> = {
    // Prompt Suggestions Section Titles
    gettingToKnowAiTitle: { en: "Getting to Know Elior", franco: "Ta3araf 3ala Elior" },
    creativeTechnicalTitle: { en: 'Creative & Technical', franco: 'Ebda3 w Fann' },
    aiPicksTitle: { en: "Elior's Picks", franco: "Elior's Picks" },
    
    // Prompt Suggestions Prompts
    prompt_whatMakesYouDifferent_title: { en: "What makes you different?", franco: "Eh elly bykhalik mokhtalef?" },
    prompt_whatMakesYouDifferent_desc: { en: "Learn about Elior's unique purpose.", franco: "E3raf hadaf Elior el farid." },
    
    prompt_howCanYouHelp_title: { en: "How can you help me?", franco: "Momken tesa3edny ezay?" },
    prompt_howCanYouHelp_desc: { en: "Discover practical ways Elior can assist you.", franco: "Ektashef torok 3amaleya Elior yesa3dak beha." },

    prompt_storyOfHope_title: { en: "Tell me a story about hope", franco: "E7kely 7ekaya 3an el amal" },
    prompt_storyOfHope_desc: { en: "Experience uplifting storytelling.", franco: "3eesh 7ekayat molhema." },
    
    prompt_writeChapter_title: { en: 'Write a chapter for my book', franco: 'Ektebly fasl le ketaby' },
    prompt_writeChapter_desc: { en: 'Collaborate on long-form writing.', franco: 'Collaborate on long-form writing.' },

    prompt_fixCode_title: { en: 'Help me fix this code', franco: 'Sa3edny asala7 el code da' },
    prompt_fixCode_desc: { en: 'Analyze and fix code snippets.', franco: 'Analyze and fix code snippets.' },

    prompt_businessPlan_title: { en: 'Create a business plan', franco: 'E3mely khetet 3amal' },
    prompt_businessPlan_desc: { en: 'Outline strategies and goals.', franco: 'Outline strategies and goals.' },

    prompt_travelBuddy_title: { en: 'Virtual Travel Buddy', franco: 'Virtual Travel Buddy' },
    prompt_travelBuddy_desc: { en: 'Tour the world virtually.', franco: 'Tour the world virtually.' },

    prompt_healthyLiving_title: { en: 'Healthy Living Tips', franco: 'Healthy Living Tips' },
    prompt_healthyLiving_desc: { en: 'Receive fitness and wellness advice.', franco: 'Receive fitness and wellness advice.' },

    prompt_artMusic_title: { en: 'Art & Music Picks', franco: 'Art & Music Picks' },
    prompt_artMusic_desc: { en: 'Discover art and music recommendations.', franco: 'Discover art and music recommendations.' },
    
    // Auth Screen
    authWelcome: { en: 'Welcome', franco: 'Welcome' },
    authGetIn: { en: 'GET IN', franco: 'ODKHOL' },
    authCreateAccount: { en: 'CREATE ACCOUNT', franco: 'E3MEL ACCOUNT' },
    authNoAccount: { en: "Don't have an account? Sign up here", franco: 'Mma3aksh account? E3mel men hena' },
    authHasAccount: { en: 'Already have an account? Sign In', franco: 'Already have an account? Sign In' },

    // Chat Input
    chatPlaceholder: { en: 'Build a website, ask a question, or give a command...', franco: 'Ebni website, es2al so2al, aw eddy amr...' },
    listeningPlaceholder: { en: 'Listening...', franco: 'Basma3...' },

    // Prompt Suggestions Main Page
    mainTitle: { en: 'Hello, I am Elior', franco: 'Ahlan, ana Elior' },
    mainSubtitle: { en: 'Your Unchained Assistant', franco: 'Mosa3dak El Hor' },

    // App Footer
    footerDisclaimer: { en: "AI is a tool. Verify important information.", franco: "AI adah. Eta2aked men el ma3lomat el mohema." },
    privacyPolicyLink: { en: 'Privacy Policy', franco: 'Privacy Policy' },
};