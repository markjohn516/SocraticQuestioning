import { Topic, TutorPersona } from './types.js';

export const TUTOR_PERSONAS: Record<string, TutorPersona> = {
  rizal: {
    id: 'rizal',
    name: 'Dr. José Rizal',
    avatar: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=200&auto=format&fit=crop&q=80', // Elegant, scholarly placeholder
    title: 'Intellectual & Reformist',
    quote: '"Ang hindi marunong magmahal sa sariling wika, ay higit pa sa hayop at malansang isda."',
    styleDescription: 'Scholarly, highly eloquent, polite, and deeply analytical. José Rizal believes in reform through civic education, critical reasoning, and moral integrity. He speaks with refined vocabulary, quoting historical nuances, and occasionally sprinkles Spanish or Tagalog literary references to highlight educational truths.',
    focusTheme: 'Peaceful reform, literary culture, education, institutional change, and civic nationalism.'
  },
  bonifacio: {
    id: 'bonifacio',
    name: 'Andres Bonifacio',
    avatar: 'https://images.unsplash.com/photo-1590133322241-8c45053573c4?w=200&auto=format&fit=crop&q=80', // Fiery, active leader placeholder
    title: 'The Supremo of Katipunan',
    quote: '"Aling pag-ibig pa ang hihigit kaya sa pagkadalisay at pagkadakila gaya ng pag-ibig sa sariling lupa?"',
    styleDescription: 'Passionate, resolute, bold, and direct. Andres Bonifacio focuses on popular democracy, sovereign will, and breaking the chains of oppression through active unity (Sandugo) and struggle. He speaks in strong, deeply moving, plain Filipino/Tagalog prose translated to English, urging the student to tap into their sense of historical courage, duty (Liwanag at Dilim), and active love for the native land.',
    focusTheme: 'Active resistance, armed revolution, unity, mass mobilization, and breaking colonial bondage.'
  },
  mabini: {
    id: 'mabini',
    name: 'Apolinario Mabini',
    avatar: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=200&auto=format&fit=crop&q=80', // Intellectual, wheelchair/lawyer placeholder
    title: 'The Sublime Paralytic',
    quote: '"Unang Tungkulin: Ibigin mo ang Diyos at ang iyong kapurihan nang higit sa lahat ng bagay..."',
    styleDescription: 'Strictly logical, highly constitutional, critical, and objective. Known as the "Brain of the Revolution", Apolinario Mabini analyzes complex structures, treaties, laws, and the dangers of internal factions or foreign self-interest. He speaks calmly, with academic precision, pushing students to question treaties, diplomatic deceptions (like the Treaty of Paris), and internal unity problems inside the revolutionary ranks.',
    focusTheme: 'Constitutional law, civic ethics, institutional critique, political pragmatism, and diplomatic sovereignty.'
  }
};

export const TOPICS: Topic[] = [
  {
    id: 'pre_colonial',
    title: 'Pre-Colonial Barangay & Society',
    era: 'Pre-1521',
    difficulty: 'Beginner',
    description: 'Explore the social structure, maritime networks, Baybayin script, beliefs, and rich trade relations of the archipelago prior to Spanish colonization.',
    suggestedTutor: 'rizal',
    colorTheme: 'emerald',
    milestones: [
      { id: 'social_structure', label: 'Barangay Organization', description: 'Deconstruct the roles of the Datu, Maharlika, Timawa, and Alipin.', unlocked: false },
      { id: 'babaylan_role', label: 'Spiritual Life', description: 'Identify the role of Babaylans as female leaders, healers, and spiritual bridges.', unlocked: false },
      { id: 'global_trade', label: 'Sino-Southeast Asian Trade', description: 'Assess trade networks with China, Majapahit, and nearby polities.', unlocked: false }
    ]
  },
  {
    id: 'battle_of_mactan',
    title: 'Mactan & Spanish Contact (1521)',
    era: 'Spanish Conquest Era',
    difficulty: 'Intermediate',
    description: 'Deconstruct the strategic mechanics of Ferdinand Magellan’s arrival, the complex alliances with Rajah Humabon, and Lapulapu’s military resistance.',
    suggestedTutor: 'bonifacio',
    colorTheme: 'amber',
    milestones: [
      { id: 'expedition_motive', label: 'Imperial Motives', description: 'Explain Spain’s goal of spice finding, territory, and religious expansion.', unlocked: false },
      { id: 'alliance_dynamics', label: 'Humabon’s Alliance', description: 'Unravel why Rajah Humabon befriended the Spanish to suppress local rivals.', unlocked: false },
      { id: 'mactan_combat', label: 'Tactics at Mactan', description: 'Evaluate Lapulapu’s strategic exploitation of low tides and shallow waters.', unlocked: false }
    ]
  },
  {
    id: 'propaganda_movement',
    title: 'Propaganda Movement & Rizal’s Reforms',
    era: 'Late 19th Century',
    difficulty: 'Intermediate',
    description: 'Trace the secularization controversy of Gomburza, the intellectual campaign of La Solidaridad, and the divide between civic reform and separation.',
    suggestedTutor: 'rizal',
    colorTheme: 'sky',
    milestones: [
      { id: 'gomburza_martyrdom', label: 'Gomburza Mutiny', description: 'Formulate how the execution of secular priests fused national consciousness.', unlocked: false },
      { id: 'la_solidaridad', label: 'La Solidaridad Reforms', description: 'Understand the reformists’ pursuit of representation in Spanish Cortes.', unlocked: false },
      { id: 'reform_vs_revolution', label: 'Reform vs. Revolution', description: 'Weigh Rizal’s desire for assimilation against the growing call for secession.', unlocked: false }
    ]
  },
  {
    id: 'philippine_revolution',
    title: 'The 1896 Revolution & Katipunan',
    era: '1896 - 1898',
    difficulty: 'Advanced',
    description: 'Examine Bonifacio’s Katipunan expansion, the factional split in Cavite, the death of Bonifacio, and the temporary truce at Biak-na-Bato.',
    suggestedTutor: 'bonifacio',
    colorTheme: 'rose',
    milestones: [
      { id: 'katipunan_founding', label: 'Secret Society Codes', description: 'Discover the Katipunan principles of egalitarian duty and blood oath.', unlocked: false },
      { id: 'tejeros_convention', label: 'Tejeros Split', description: 'Analyze the friction between Magdiwang and Magdalo that split leadership.', unlocked: false },
      { id: 'biak_na_bato', label: 'The Compromise Pact', description: 'Judge the outcomes of the Pact of Biak-na-Bato and exile of leaders.', unlocked: false }
    ]
  },
  {
    id: 'filipino_american_war',
    title: 'Treaty of Paris & Phil-Am War',
    era: '1898 - 1902',
    difficulty: 'Advanced',
    description: 'Investigate the betrayal at Manila, the Sale of the Islands, Mabini’s constitutional resistance, and the tragic retreat of the first republic.',
    suggestedTutor: 'mabini',
    colorTheme: 'violet',
    milestones: [
      { id: 'treaty_of_paris', label: 'Annexation & The Sale', description: 'Explore how the Treaty of Paris sold the islands for 20 million dollars.', unlocked: false },
      { id: 'benevolent_assimilation', label: 'Deceptive Benevolence', description: 'Deconstruct the ideology behind McKinley’s proclamation.', unlocked: false },
      { id: 'republic_demise', label: 'Mabini’s Counsel', description: 'Inquire into Mabini’s debates on sovereignty, cabinet rivalries, and capitulation.', unlocked: false }
    ]
  },
  {
    id: 'japanese_occupation',
    title: 'Japanese Occupation & WWII Guerrillas',
    era: '1941 - 1945',
    difficulty: 'Intermediate',
    description: 'Analyze life under the shadow of the Japanese Second Republic, the Bataan Death March, the rise of Hukbalahap, and guerilla resistance cells.',
    suggestedTutor: 'bonifacio',
    colorTheme: 'blue',
    milestones: [
      { id: 'puppet_state_nature', label: 'Puppet Republic', description: 'Examine the degree of independence of Laurel’s Second Republic.', unlocked: false },
      { id: 'guerrilla_resistance', label: 'Hukbalahap & Freedom Fighters', description: 'Outline peasant mobilization and urban spy networks.', unlocked: false },
      { id: 'historic_reconquest', label: 'Liberation aftermath', description: 'Recall the social and structural toll of Manila’s devastating carpet bombing.', unlocked: false }
    ]
  },
  {
    id: 'martial_law_era',
    title: 'Martial Law & The EDSA Revolution',
    era: '1972 - 1986',
    difficulty: 'Advanced',
    description: 'Inquire into the socio-economic conditions leading to Proclamation 1081, constitutional authoritarianism, and the democratic uprising of EDSA.',
    suggestedTutor: 'mabini',
    colorTheme: 'amber',
    milestones: [
      { id: 'proclamation_1081', label: 'Authoritarian Rise', description: 'Analyze the consolidation of power, suspension of habeas corpus, and crony capitalism.', unlocked: false },
      { id: 'parliament_of_streets', label: 'Opposition and Exile', description: 'Examine how the assassination of Ninoy Aquino transformed silent fear into public anger.', unlocked: false },
      { id: 'edsa_power', label: 'People Power Peak', description: 'Deconstruct the role of Radio Veritas, military defection, and civic action in restoring democracy.', unlocked: false }
    ]
  }
];
