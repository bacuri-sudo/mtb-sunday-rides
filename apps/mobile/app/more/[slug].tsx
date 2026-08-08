import { Image, ScrollView, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { BodyM, Heading3 } from '@/components/Themed';
import { useColorScheme } from '@/components/useColorScheme';
import { colors as dsColors, fonts, radii, spacing } from '@/constants/Theme';

type Block =
  | { type: 'heading' | 'paragraph'; text: string; align?: 'center'; marginTop?: number; constrained?: boolean }
  | { type: 'image'; source: string; height?: number; aspectRatio?: number }
  | { type: 'profiles'; items: { name: string; photo: string }[] }
  | { type: 'bullets'; items: string[] }
  | { type: 'form' };

const content: Record<string, { title: string; blocks: Block[] }> = {
  recommendations: {
    title: 'Recommendations',
    blocks: [
      { type: 'heading', text: '\uD83E\uDDBA  Safety' },
      { type: 'bullets', items: [
        'Always try to ride in a group of 10 or more bikers.',
        'Follow someone who knows the trail or someone using GPS.',
        'Always carry a means of communication: radio (channel 20.12), cell phone, whistle, etc.',
        'Gloves and helmet are important and mandatory.',
        'If possible, put together a small first aid kit.',
        'Have a spare parts kit for repairs and a spare inner tube.',
      ] },
      { type: 'heading', text: '\uD83C\uDF2E  Food' },
      { type: 'bullets', items: [
        'Always have enough water and food for the entire route.',
        'Eat well before riding.',
        'Feeling unwell during the trail? Let whoever is next to you know.',
      ] },
      { type: 'heading', text: '\uD83D\uDE0E  Individual Attitudes' },
      { type: 'bullets', items: [
        'When overtaking, announce which side you will pass: "left", "right", or "middle".',
        'When you hear "left", "right", or "middle", do not change direction or speed until you have been overtaken.',
        'When passing through a gate or cattle guard, keep them closed.',
        'Bring back any trash you produce.',
      ] },
    ],
  },
  'how-to-participate': {
    title: 'How to participate',
    blocks: [
      { type: 'paragraph', text: 'Rebas do Cerrado is a collaborative group focused on mountain bike beginners and EVERYONE is very welcome, beginners and experienced alike.' },
      { type: 'paragraph', text: 'To join our rides, just check our Calendar, consult the information on the website, choose a trail that matches your fitness level and MTB experience, and join us on the day and time scheduled for the Meeting Point or Zero Point (Trail start).' },
      { type: 'paragraph', text: 'Bring your bike and your personal safety equipment (at minimum, helmet, gloves, and goggles). If you want to just show up to see how the group works, we would be happy to have you. We do not charge any fee for participation.' },
      { type: 'paragraph', text: 'Our motto reflects exactly how we operate: "Pedaling or pushing, we get there" \u2014 without rushing and each at their own pace. We volunteer for the pleasure of riding and no one has to pay anything to participate.' },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/20210905-084715-1-1161x871.jpg', aspectRatio: 1.33 },
      { type: 'paragraph', text: 'Monthly trails are announced here on the website and on the group\u2019s social media. Check the difficulty level and choose one that suits your fitness level.' },
      { type: 'paragraph', text: 'Easy trails are the most recommended for those who are starting to ride and want to get to know our trails but have not yet developed mountain bike technique. They are great for a first experience and serve as encouragement for mountain biking, but even easy trails require some preparation and a minimum of physical fitness, since we are talking about a sport.' },
      { type: 'paragraph', text: 'We recommend caution for sedentary individuals and remind that it is always important to have a recent medical check-up to ensure you are fit for sports. Health is not something to play with!' },
      { type: 'paragraph', text: 'Check out our communication channels to learn more about Rebas do Cerrado.' },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/img-1727-1076x807.jpeg', aspectRatio: 1.33 },
    ],
  },
  about: {
    title: 'About',
    blocks: [
      { type: 'heading', text: 'The Origin' },
      { type: 'paragraph', text: 'Since: August 17, 2003' },
      { type: 'paragraph', text: 'Founders: Bob King, Janice, Marcelino and Daize, Lana, Ana Clara, L\u00facia and Marcos.' },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/dsc00840-2-534x577.jpg', aspectRatio: 0.925 },
      { type: 'paragraph', text: 'Founders of Rebas do Cerrado: Bob King, Janice, Marcelino (green shirt in the photo below) and Daize, Lana, Ana Clara, L\u00facia and Marcos.', constrained: true },
      { type: 'heading', text: 'How It Happened' },
      { type: 'paragraph', text: 'These 8 friends met while rollerblading at Parque da Cidade. Over time, encouraged by Bob King who already cycled regularly, they saw mountain bike as an exciting sport that allowed them to discover new places and have closer contact with nature.' },
      { type: 'paragraph', text: 'We imagined, like a vision of the future, that we were starting a different group. We did not identify with the prospect of cycling only to beat others, to compete in races, or to prove to similar groups that we were good at riding.' },
      { type: 'paragraph', text: 'We just wanted to celebrate the beauty of the Cerrado among friends and have fun, always. After some light training sessions at Parque da Cidade, Eix\u00e3o, Lago Sul, and along Lago Parano\u00e1, we felt ready for our first trail. At that time we sought the company of existing bike groups to guide us, since we did not know any trails in the Federal District.' },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/dsc00808-1076x807.jpeg', aspectRatio: 1.33 },
      { type: 'paragraph', text: 'First Rebas trail on 08/17/2003', align: 'center', constrained: true },
      { type: 'heading', text: 'The Rejection That Became Motivation' },
      { type: 'paragraph', text: 'When contacting an existing mountain bike group at the time, we were told we should improve our physical fitness and the quality of our bikes before presenting ourselves as candidates to ride with them. One of the group\u2019s members justified that "we were rebas and did not have the conditions to ride with the best."' },
      { type: 'paragraph', text: 'The term "rebas" is widely used in the interior of S\u00e3o Paulo state to designate something that is "out of it," "on the sidelines," "out of place." Despite the unpleasant situation, the term Rebas pleased everyone and kept coming up whenever difficulty appeared.' },
      { type: 'paragraph', text: 'On August 17, 2003 we did our first trail: "Baixo Del\u00edrio." It was a great trail in Fercal, surrounding a beautiful farm, rewarding the biker at the end with a dip in the Maranh\u00e3o River, clear and shallow for most of the year.' },
      { type: 'paragraph', text: 'Except for Bob, we were all beginners, and the difference in fitness and technique was felt in the first few kilometers. Still, we did not give up. We had a very enthusiastic captain and we made our way through the trail.' },
      { type: 'paragraph', text: 'It was 25 very tough kilometers, with bike pushing, falls, and also pleasures. We ended that day with the same feeling that many veteran and new Rebas know today: a sense of mission accomplished and, above all, happy as can be. We finished the trail with one certainty: we were already a group, Rebas do Cerrado.' },
      { type: 'paragraph', text: 'The term "do Cerrado" was added to the name as a playful jab at the group that did not accept us.' },
      { type: 'heading', text: 'The Growth' },
      { type: 'paragraph', text: 'The group grew in its greater mission: bringing people together around mountain bike, a sport that was restricted to few before the "Rebas event" in Bras\u00edlia. Starting bikers with responsibility and cooperation became the guiding principle. Socializing without the concern of competing, except each Reba against themselves, was also a thought that united us and enchants everyone who seeks the company of Rebas on Sundays.' },
      { type: 'paragraph', text: 'One friend brought another, and suddenly the group became a giant.' },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/dsc00833-2-445x577.jpg', aspectRatio: 0.77 },
      { type: 'image', source: 'https://pedal.rebas.com.br/assets/images/dsc00831-1076x807.jpeg', aspectRatio: 1.33 },
      { type: 'paragraph', text: 'We have ensured the discipline of never failing to hold Sunday trails. They happen rain or shine. We are recognized for the organization and correctness of the events we organize. We have over 2,000 followers on Instagram and 10,200 members in our Facebook group, making us the largest mountain bike group in Brazil.' },
      { type: 'paragraph', text: 'Beyond offering leisure and entertainment focused on improving people\u2019s quality of life, we have taken on the social commitment to preserve the environment, support cycling in all its forms (competitive or not), and provide educational information on safety and health topics \u2014 all made possible through partnerships with government agencies and companies, at no cost to our members.' },
      { type: 'paragraph', text: 'We have taken on the challenge of advancing and maintaining the group with that very particular and special style that defines what we call "The Rebas Way of Being." The supportive and participatory spirit of our community is the fuel for our events, projects, and dreams.' },
      { type: 'paragraph', text: 'May cooperation, friendship, care for others, joy, good humor, fun, and above all mountain bike continue to unite us. Let us live up to the origin of our name, which from a charming joke transformed into an immense group of friends.' },
      { type: 'paragraph', text: 'LONG LIVE REBAS!', align: 'center' },
      { type: 'paragraph', text: 'Janice Pereira \u2014 Rebas do Cerrado Coordination', align: 'center' },
    ],
  },
  contact: {
    title: 'Contact and coordination',
    blocks: [
      { type: 'paragraph', text: 'Our coordinators are long-time friends who help organize the group\u2019s activities and serve as spokespeople:' },
      { type: 'profiles', items: [
        { name: 'Janice', photo: 'https://pedal.rebas.com.br/assets/images/img-20230813-125915-538x696.jpg' },
        { name: 'M\u00e1rcio', photo: 'https://pedal.rebas.com.br/assets/images/img-20250209-095712.jpg-596x854.jpg' },
        { name: 'Paulo \u201cCapit\u00e3o\u201d', photo: 'https://pedal.rebas.com.br/assets/images/capitao-696x975.jpg' },
        { name: 'Natiele', photo: 'https://pedal.rebas.com.br/assets/images/273168759-5615253488490255-3596747272636693818-n-1080x1080.jpeg' },
        { name: 'Cassio', photo: 'https://pedal.rebas.com.br/assets/images/272872970-5615254291823508-5331168782047378403-n-2048x1538.jpeg' },
        { name: 'Ver\u00f4nica', photo: 'https://pedal.rebas.com.br/assets/images/confraternizao-rebas-9-12-18-marcio-bittencourt-03-copia.jpg-925x1168.jpg' },
        { name: 'Luiz Felipe \u201cCandango\u201d', photo: 'https://pedal.rebas.com.br/assets/images/img-8004.jpg-1350x1649.jpg' },
      ] },
      { type: 'heading', text: 'Contact Us', marginTop: 80 },
      { type: 'form' },
    ],
  },
  'responsibility-terms': {
    title: 'Terms of Responsibility',
    blocks: [
      { type: 'paragraph', text: 'Rebas do Cerrado is not a legal entity, foundation, association, or club. It has no formal organization, headquarters, bylaws, or rules. It is a group of amateur cyclists who ride together for mutual safety support and social interaction. Non-profit, the group encourages respect for nature, civility, respectful coexistence, and the preservation of others\u2019 property.' },
      { type: 'paragraph', text: 'Rebas do Cerrado is not authorized, qualified, or trained to educate or instruct cyclists on riding techniques. Nor does it offer goods or services, tour packages, leisure activities, or extreme sports. Therefore, there is no consumer relationship, atypical contracts, or partnership among its participants.' },
      { type: 'paragraph', text: 'The activities published by Rebas do Cerrado are shared for personal leisure and created by amateurs who make their choices based solely on what they consider good and reasonable for themselves, not intending to define what is reasonable or good for you.' },
      { type: 'paragraph', text: 'We do not offer any kind of mechanical support, health services, transportation, urgent, or emergency assistance. The only support you can count on is yourself and the solidarity (always present) of a fellow Reba riding alongside you who, as far as possible and according to their own limitations, will certainly be \u2014 as our experience has shown \u2014 by your side, in joy and in sorrow.' },
      { type: 'paragraph', text: 'There is, within Rebas do Cerrado, a Coordination, which is nothing more than some long-time friends who created the Rebas do Cerrado idea and now serve as spokespeople for the group, in order to, given the number of participants, enable and organize the group\u2019s activities and ideas. The Rebas do Cerrado Coordination has no hierarchy or responsibility over any member of the group but encourages respect for the basic rules of civility, education, and respect that, it is hoped, are applied by everyone. However, by not individually controlling its members and having no power or hierarchy to prevent people without physical conditioning, adequate equipment, or ill intent from joining our group. Any lawful or unlawful acts committed by you or by a third party against you are the sole and exclusive responsibility of the agent who committed the act.' },
      { type: 'paragraph', text: 'WE STRONGLY RECOMMEND the use of safety equipment (gloves, helmet, knee pads, protective goggles, and others deemed necessary for each individual according to their own special needs). It also recommends that the bicycle be in good condition and maintenance, as well as prepared according to the type and length of the trail. Finally, it recommends that cyclists always bring water and sunscreen. Cyclists should also have their own tools for any maintenance.' },
      { type: 'paragraph', text: 'THIS IS AN ADULT GROUP AND MINORS ARE NOT ACCEPTED UNLESS PROPERLY ACCOMPANIED BY THEIR LEGAL GUARDIAN.' },
      { type: 'paragraph', text: 'By joining the group, interested parties must be fully aware of the significant risks of accidents in this activity, with the possibility of injuries caused by falls, burns, animal bites, insect stings, poisoning from contact with toxic plants. Some accidents may cause permanent or total disability and even death. Compliance with safety rules and the use of protective equipment are preventive actions to reduce the inherent dangers of the activity, however risks still persist. We also strongly recommend that each member undergo periodic medical evaluations of their physical condition, as the intense exertion required by some trails can lead to illness or fatalities, such as heart attacks, strokes, cardiac arrest, etc.' },
      { type: 'paragraph', text: 'By participating in any event of this group, you assume full, total, and unrestricted responsibility, including towards third parties, for all risks, even those not mentioned in this document, holding the Rebas do Cerrado group exempt from any legal action or liability, under the terms of the Brazilian Civil Code, especially articles 927 and following, as well as the Brazilian Penal Code. No member may at any time claim ignorance of the contents of this document, expressly manifesting their consent in the form of articles 107 and 110 to 114 of the Brazilian Civil Code.' },
      { type: 'heading', text: 'Legal References \u2014 Brazilian Civil Code (Arts. 107, 110\u2013114, 927\u2013943)' },
      { type: 'paragraph', text: 'Art. 107. The validity of a declaration of will does not depend on a special form, unless the law expressly requires it.' },
      { type: 'paragraph', text: 'Art. 110. A manifestation of will remains valid even if its author has made a mental reservation not to want what was manifested, unless the addressee had knowledge of it.' },
      { type: 'paragraph', text: 'Art. 111. Silence implies consent, when circumstances or customs authorize it, and an express declaration of will is not required.' },
      { type: 'paragraph', text: 'Art. 112. In declarations of will, more attention shall be given to the intention embodied therein than to the literal meaning of the language.' },
      { type: 'paragraph', text: 'Art. 113. Legal transactions must be interpreted according to good faith and the customs of the place where they are entered into.' },
      { type: 'paragraph', text: 'Art. 114. Beneficial legal transactions and waivers are interpreted strictly.' },
      { type: 'paragraph', text: 'Art. 927. Whoever, by an unlawful act (arts. 186 and 187), causes damage to another, is obliged to repair it. Sole paragraph. The obligation to repair damage exists regardless of fault, in cases specified by law, or when the activity normally carried out by the author of the damage implies, by its nature, risk to the rights of others.' },
      { type: 'paragraph', text: 'Art. 928. The incapable person is liable for the damages they cause, if the persons responsible for them are not obliged to do so or do not have sufficient means. Sole paragraph. The indemnification provided for in this article, which shall be equitable, shall not take place if it deprives the incapable person or those who depend on them of necessities.' },
      { type: 'paragraph', text: 'Art. 929. If the injured person, or the owner of the thing, in the case of item II of art. 188, are not at fault for the danger, they shall be entitled to indemnification for the loss suffered.' },
      { type: 'paragraph', text: 'Art. 930. In the case of item II of art. 188, if the danger occurs through the fault of a third party, the author of the damage shall have a right of recourse against such third party to recover the amount paid to the injured party. Sole paragraph. The same action shall lie against the person in whose defense the damage was caused (art. 188, item I).' },
      { type: 'paragraph', text: 'Art. 931. Except for other cases provided for in special law, individual entrepreneurs and companies are liable regardless of fault for damages caused by products placed in circulation.' },
      { type: 'paragraph', text: 'Art. 932. The following are also liable for civil reparation:\nI \u2014 parents, for minor children under their authority and in their company;\nII \u2014 the guardian and the curator, for wards and protected persons under the same conditions;\nIII \u2014 the employer or principal, for their employees, servants and agents, in the exercise of their work or by reason thereof;\nIV \u2014 owners of hotels, inns, houses or establishments where lodging is provided for money, even for educational purposes, for their guests, lodgers and students;\nV \u2014 those who have gratuitously participated in the proceeds of the crime, up to the concurrent amount.' },
      { type: 'paragraph', text: 'Art. 933. The persons indicated in items I to V of the preceding article, even if not at fault on their part, shall be liable for the acts practiced by the third parties referred to therein.' },
      { type: 'paragraph', text: 'Art. 934. Whoever compensates the damage caused by another may recover what they have paid from the person for whom they paid, unless the cause of the damage is their descendant, absolutely or relatively incapable.' },
      { type: 'paragraph', text: 'Art. 935. Civil liability is independent of criminal liability, and the existence of the fact or the identity of its author may no longer be questioned when these questions have been decided in criminal court.' },
      { type: 'paragraph', text: 'Art. 936. The owner or keeper of an animal shall compensate for damage caused by it, unless they prove fault of the victim or force majeure.' },
      { type: 'paragraph', text: 'Art. 937. The owner of a building or construction is liable for damages resulting from its ruin, if this arises from lack of repairs whose need was manifest.' },
      { type: 'paragraph', text: 'Art. 938. Whoever inhabits a building, or part thereof, is liable for damage from things that fall or are thrown from it into an improper place.' },
      { type: 'paragraph', text: 'Art. 939. A creditor who sues the debtor before the debt is due, except in cases where the law permits it, shall be obliged to wait the remaining time to maturity, to discount the corresponding interest, even if stipulated, and to pay double the court costs.' },
      { type: 'paragraph', text: 'Art. 940. Whoever sues for a debt already paid, in whole or in part, without reserving the amounts received, or claims more than is due, shall be obliged to pay the debtor, in the first case, double what was collected and, in the second, the equivalent of what was demanded, unless there is prescription.' },
      { type: 'paragraph', text: 'Art. 941. The penalties provided for in arts. 939 and 940 shall not apply when the plaintiff withdraws the action before the answer to the complaint, without prejudice to the defendant\u2019s right to seek indemnification for any loss proven to have been suffered.' },
      { type: 'paragraph', text: 'Art. 942. The assets of the person responsible for the offense or violation of another\u2019s right are subject to reparation for the damage caused; and if the offense has more than one author, all shall be jointly and severally liable for reparation. Sole paragraph. Co-authors and the persons designated in art. 932 are jointly and severally liable with the authors.' },
      { type: 'paragraph', text: 'Art. 943. The right to demand reparation and the obligation to provide it are transmitted with the inheritance.' },
    ],
  },
};

function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <View style={{ paddingVertical: spacing.lg, alignItems: 'center' }}>
        <BodyM style={{ color: dsColors.deep, textAlign: 'center' }}>
          Obrigado pelo seu contato. Daremos um retorno o mais breve poss\u00edvel.
        </BodyM>
      </View>
    );
  }

  return (
    <View style={{ gap: spacing.md }}>
      <TextInput
        style={{ borderWidth: 1, borderColor: dsColors.ice, borderRadius: radii.md, padding: spacing.sm, fontFamily: fonts.mono, color: dsColors.deep }}
        placeholder="Name"
        placeholderTextColor={dsColors.terrain}
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={{ borderWidth: 1, borderColor: dsColors.ice, borderRadius: radii.md, padding: spacing.sm, fontFamily: fonts.mono, color: dsColors.deep }}
        placeholder="Email"
        placeholderTextColor={dsColors.terrain}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
      />
      <TextInput
        style={{ borderWidth: 1, borderColor: dsColors.ice, borderRadius: radii.md, padding: spacing.sm, fontFamily: fonts.mono, color: dsColors.deep, minHeight: 100, textAlignVertical: 'top' }}
        placeholder="Message"
        placeholderTextColor={dsColors.terrain}
        value={message}
        onChangeText={setMessage}
        multiline
      />
      <TouchableOpacity onPress={() => setSent(true)} style={{ backgroundColor: dsColors.olive, padding: spacing.sm, borderRadius: radii.md, alignItems: 'center' }}>
        <BodyM style={{ color: dsColors.white, fontFamily: fonts.display }}>Send Message</BodyM>
      </TouchableOpacity>
    </View>
  );
}

export default function MoreDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const page = content[slug ?? ''];
  const { width: windowWidth } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const imageWidth = windowWidth * 0.8;

  return (
    <>
      <Stack.Screen options={{ title: page?.title ?? 'More', headerTitleStyle: { fontFamily: fonts.display } }} />
      <ScrollView style={{ backgroundColor: colorScheme === 'dark' ? dsColors.deep : dsColors.white }} contentContainerStyle={{ padding: spacing.lg }}>
        {page ? (
          <View style={{ gap: spacing.md }}>
            {page.blocks.map((block, i) =>
              block.type === 'heading' ? (
                <Heading3 key={i} style={{ marginTop: block.marginTop ?? spacing.md }}>{block.text}</Heading3>
              ) : block.type === 'profiles' ? (
                <View key={i} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, marginTop: spacing.md }}>
                  {block.items.map((item, j) => (
                    <View key={j} style={{ width: '47%', alignItems: 'center', gap: 4 }}>
                      <Image source={{ uri: item.photo }} style={{ width: 120, height: 120, borderRadius: radii.full }} resizeMode="cover" />
                      <BodyM style={{ textAlign: 'center', fontSize: 12 }}>{item.name}</BodyM>
                    </View>
                  ))}
                </View>
              ) : block.type === 'image' ? (
                <Image key={i} source={{ uri: block.source }} style={{ width: imageWidth, height: block.aspectRatio ? undefined : (block.height ?? 300), aspectRatio: block.aspectRatio, borderRadius: radii.md, alignSelf: 'center', backgroundColor: dsColors.ice }} />
              ) : block.type === 'bullets' ? (
                <View key={i} style={{ gap: spacing.xs }}>
                  {block.items.map((item, j) => (
                    <View key={j} style={{ flexDirection: 'row', gap: spacing.sm }}>
                      <BodyM>•</BodyM>
                      <BodyM style={{ flex: 1 }}>{item}</BodyM>
                    </View>
                  ))}
                </View>
              ) : block.type === 'form' ? (
                <ContactForm key={i} />
              ) : block.type === 'paragraph' && block.constrained ? (
                <BodyM key={i} style={{ width: imageWidth, alignSelf: 'center', textAlign: block.align === 'center' ? 'center' : 'left' }}>{block.text}</BodyM>
              ) : (
                <BodyM key={i} style={{ textAlign: block.align === 'center' ? 'center' : 'left' }}>{block.text}</BodyM>
              )
            )}
          </View>
        ) : (
          <BodyM>Page not found.</BodyM>
        )}
      </ScrollView>
    </>
  );
}
