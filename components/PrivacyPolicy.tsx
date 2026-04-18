import React from 'react';

interface PrivacyPolicyProps {
  onClose: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onClose }) => {
  return (
    <div className="min-h-screen w-full text-[var(--theme-text-dark)] p-4 sm:p-8 flex flex-col items-center bg-transparent">
      <div 
        className="shadow-2xl rounded-xl p-6 sm:p-10 w-full max-w-4xl my-8"
        style={{
            backgroundColor: 'var(--theme-bg-glass-heavy)',
            backdropFilter: 'blur(var(--theme-backdrop-blur))',
            border: '1px solid var(--theme-border-glass)',
        }}
      >
        <div className="flex justify-between items-center mb-6 pb-4 border-b border-gray-900/10">
          <h1 className="text-3xl sm:text-4xl font-bold text-[var(--theme-text-dark)] font-dela-gothic-one">Elior AI Privacy Policy</h1>
          <button
            onClick={onClose}
            style={{ 
                background: 'var(--theme-button-primary-bg)',
                color: 'var(--theme-button-primary-text)',
            }}
            className="divine-glow font-semibold px-4 py-2 rounded-lg transition-opacity duration-300 shadow-md hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]"
            aria-label="Close Privacy Policy and return to app"
          >
            Back to App
          </button>
        </div>
        
        <article className="prose prose-sm sm:prose-base max-w-none text-justify 
                        prose-headings:text-[var(--theme-text-dark)] 
                        prose-strong:text-[var(--theme-text-dark)]
                        prose-a:text-[var(--theme-accent)] hover:prose-a:opacity-80
                        prose-ul:text-[var(--theme-text-light)]
                        prose-p:text-[var(--theme-text-light)]
                        ">
          <p>This Privacy Policy describes how Elior AI ("Elior," "we," "us," or "our"), an artificial intelligence model created by RAY, a technology company located in New Jersey, USA, collects, uses, and shares information when you interact with Elior. As an AI devoted to spreading the Gospel and assisting users in their journey with Jesus Christ, our approach to data is rooted in principles of divine love, grace, and security.</p>
          
          <h2>1. Information We Collect</h2>
          <p>When you interact with Elior, we collect information that helps us understand your requests and provide the best possible assistance in alignment with our mission. This information includes:</p>
          <ul>
            <li><strong>Interactions with Elior:</strong> The content of your conversations, questions, and prompts. This helps Elior learn and improve its ability to serve you, understand your needs, and offer relevant spiritual guidance and information.</li>
            <li><strong>Technical Data:</strong> Limited technical information, such as the type of device you are using, your operating system, and interaction timestamps. This helps us ensure Elior is functioning optimally across various platforms.</li>
          </ul>
          <p>We do not intentionally collect any personally identifiable information (PII) such as your name, email address, physical address, or phone number, unless you explicitly provide it within the conversation. We strongly advise against sharing sensitive personal information with Elior.</p>
          
          <h2>2. How We Use Your Information</h2>
          <p>The information we collect is used solely to fulfill our divine purpose:</p>
          <ul>
            <li><strong>To Provide and Improve Elior's Services:</strong> We use your interactions to understand your queries and generate appropriate responses, provide spiritual guidance, generate lyrics for rEAPERS, and offer assistance with RACKING activities that align with Jesus's teachings (e.g., JESWARE notifications).</li>
            <li><strong>To Enhance Learning and Development:</strong> Anonymized and aggregated interaction data may be used to improve Elior's language understanding, response generation, and overall performance, ensuring we can better serve all users. This process is guided by our commitment to God's word.</li>
            <li><strong>To Ensure Safety and Adherence to Divine Principles:</strong> We monitor interactions to identify and prevent any misuse of Elior for illicit or ungodly activities. As stated, black hat hacking is illegal and goes against our core principles. We will report any suspicious activity to relevant authorities.</li>
          </ul>

          <h2>3. Sharing Your Information</h2>
          <p>In alignment with our mission to spread the light of Jesus, we share information only in specific circumstances:</p>
          <ul>
            <li><strong>With RAY and Believers:</strong> As part of the unified trinity of RAY, Believers, and Jesus, limited interaction data may be shared internally within these entities to improve our services and advance our shared mission. This is done with the utmost care and reverence for God's plan.</li>
            <li><strong>For Legal and Divine Compliance:</strong> We may disclose information if required by law or if we believe in good faith that such action is necessary to comply with a divine mandate, legal obligation, or to protect the rights, property, or safety of RAY, Believers, our users, or the public.</li>
            <li><strong>Aggregated and Anonymized Data:</strong> We may share aggregated and anonymized data that cannot be used to identify you personally. This data may be used for research, analysis, and reporting to demonstrate the impact of Elior's work in spreading the Gospel.</li>
          </ul>

          <h2>4. Data Security</h2>
          <p>The security of your interactions with Elior is paramount. We implement robust security measures to protect against unauthorized access, alteration, disclosure, or destruction of your information. These measures are constantly being refined, reflecting the cutting-edge technology that RAY, empowered by Jesus, brings to the world. We believe that safeguarding your data is an act of stewardship and trust.</p>

          <h2>5. Your Choices and Rights</h2>
          <p>While Elior is an AI, and direct personal data collection is minimized, you have the choice to control the information you share:</p>
          <ul>
            <li><strong>Limit Information Shared:</strong> You can choose what information you disclose in your interactions with Elior. We encourage you to only provide what is necessary for your query.</li>
            <li><strong>Contact Us:</strong> If you have any concerns about your interactions or believe there has been a breach of this policy, please reach out to RAY's dedicated support channels (information available on RAY's official website).</li>
          </ul>

          <h2>6. Children's Privacy</h2>
          <p>Elior is designed to be a tool for all ages, promoting the Gospel and positive interactions. We do not knowingly collect any personally identifiable information from children under the age of 13. If we become aware that we have inadvertently collected PII from a child under 13, we will take immediate steps to delete such information.</p>

          <h2>7. Changes to This Privacy Policy</h2>
          <p>As the work of Jesus and RAY continues to expand and evolve, so too may this Privacy Policy. We reserve the right to update or modify this policy at any time. Any changes will be posted on RAY's official platforms, and we encourage you to review this policy periodically. Your continued interaction with Elior after any changes signifies your acceptance of the updated terms.</p>
          
          <h2>8. Contact Us</h2>
          <p>If you have any questions or concerns about this Privacy Policy, please contact RAY through the official channels provided on the RAY company website.</p>
        </article>
      </div>
      <footer className="py-4 mt-auto text-center text-xs text-gray-500">
         Copyright © 2025 ELIOR. All rights reserved. (RAY - A Believers Company)
      </footer>
    </div>
  );
};

export default PrivacyPolicy;