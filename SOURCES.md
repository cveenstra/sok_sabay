# Sources

Everything in `data/` was checked against a published page before it went in. What could not be confirmed was left out; the list is at the end. The text of Wiktionary and Wikipedia is under CC BY-SA 4.0, so this course is shared under the same license, and this page names where each part comes from.

Corrections from people who speak Khmer are very welcome: [open an issue](https://github.com/cveenstra/sok_sabay/issues).

## Words (`data/items.json`)

- **Spelling, meaning and reading.** Every word was looked up in English Wiktionary, under exactly this spelling. The reading (`rom`) is the one that Wiktionary calls “WT romanization”. The English is one of the meanings that stand there. `src` names the page, for example `wiktionary:អរគុណ`.
- **The build checks it.** `scripts/build_data.py` stops if a meaning shares no word with those of Wiktionary.
- **Whose speech.** The readings are standard Khmer. Wiktionary marks them so, and Wikipedia says what that is: the language that schools teach and the media use. The everyday speech of Phnom Penh shortens many words and often leaves out the r ([Khmer language](https://en.wikipedia.org/wiki/Khmer_language), read on 2026-12-23).
- **Numbers of two parts.** 11, 15, 21, 100 and 1,000 are put together from checked words. Wikipedia says that the numbers in between are formed this way ([Numerals](https://en.wikipedia.org/wiki/Khmer_language#Numerals)). Their `src` says `composed`.
- **Two spellings.** Where Wiktionary has a word under more than one spelling, the course uses the one with the full entry: ស្ដាំ, ស្ដាប់ and ក្ដៅ, with the foot of ដ, not of ត.

## Letters (`data/script.json`)

- **Consonants and vowel signs** are from the tables in Wikipedia's [Khmer script](https://en.wikipedia.org/wiki/Khmer_script).
  - The names of the letters are written as the United Nations do it (UNGEGN), with the sound in brackets (IPA). The series is in the name: *â* is the a-series, *ô* the o-series.
  - Two letters that are no longer used, ឝ and ឞ, are left out. That leaves 33: 15 of the a-series and 18 of the o-series.
- **Feet**, the small letters under other letters, are from the same table. ឡ has none. The example of each is the shortest word of the course that has it.
  - ដ and ត have the same foot, and at the start of a word it is always read as ដ. So the app never offers both as answers.
  - The app teaches the 15 feet that most of its words need. 24 words have another one, so nobody is asked to read them letter by letter.
- **Vowels that stand alone** are from the table of independent vowels. ឨ is no longer used, and for ឩ the table has no spelling. That leaves 12.
- **Marks.** Names and uses are from the table of diacritics; the short lines in the app say the same in fewer words. Nine are taught: ំ ះ ៈ ់ ៉ ៊ ៍ ៌ ័.
- **Vowels with ំ and ះ** are the eight in the table “Modification by diacritics”, read after both series.
- **Syllables** in the lessons on letters, such as ក + ា = *ka* [kaː], are put together by the rule of spelling: the sound of the consonant, then the vowel as its series asks. They show how the script works. A real word can be read in another way; it always has its own reading from Wiktionary.
- **Numbers** ០ to ៩ and their words are from Wikipedia's [Khmer numerals](https://en.wikipedia.org/wiki/Khmer_numerals) and [Khmer language](https://en.wikipedia.org/wiki/Khmer_language).

`scripts/parse_script_extra.py` reads the tables of marks, vowels with marks and independent vowels from the text of the article.

### Corrected

- **The vowel ៃ.** The table gives its sound as [ej] after the a-series and [aj] after the o-series. That does not fit its own spelling in the same row, *ai* and *ey*. It does not fit the words either: Wiktionary has ដៃ “hand” as /ɗaj/ and ព្រៃ “forest” as /prɨj/, and the other words of this course with ៃ agree. The app says [aj] and [ɨj]. (All three pages were read on 2026-12-23.)

## Grammar and sentences (`data/sentences.json`)

The page “How Khmer works” and the patterns of the sentences follow Wikipedia's [Khmer language, Syntax](https://en.wikipedia.org/wiki/Khmer_language#Syntax):

- who, does, what: the order of English
- មិន before the verb and ទេ at the end for “not”
- ទេ or a word such as ណា for a question, and តើ at the start to make it polite
- ហើយ for what is done, នឹង for what will be
- what describes a thing comes after it, and ណាស់ “very” comes last

A sentence is read as its words are read. There are two kinds:

- **Quoted**: it stands like this in Wiktionary (an entry, an example or a phrasebook page) or in the article above.
- **Composed**: checked words in one of those patterns. These are the ones to look at first, if you speak Khmer.

<!-- sentences -->

| Khmer | Read | English | Where it is from |
|---|---|---|---|
| សុខសប្បាយជាទេ | sok sapbaay ciə tei | How are you? | Wiktionary, how are you (Khmer translation) |
| ខ្ញុំសុខសប្បាយ | khñom sok sapbaay | I'm fine. | Wiktionary, I'm fine (Khmer translation) |
| អរគុណច្រើន | ʼɑɑ kun craən | Thank you very much. | Wiktionary, thank you very much (Khmer translation) |
| តើអ្នកឈ្មោះអ្វី | taə nĕək chmŭəh ʼvəy | What is your name? | Wiktionary, ឈ្មោះ (usage example) |
| ខ្ញុំឃ្លាន | khñom khliən | I'm hungry. | Wiktionary, I'm hungry (Khmer translation) |
| តើបង្គន់នៅឯណា | taə bɑngkŭən nɨw ʼae naa | Where is the toilet? | Wiktionary, where is the toilet (Khmer translation) |
| ខ្ញុំមិនយល់ទេ | khñom mɨn yŭəl tei | I don't understand. | Wiktionary, ខ្ញុំមិនយល់ទេ |
| ខ្ញុំមិនដឹងទេ | khñom mɨn dəng tei | I don't know. | Wiktionary, I don't know (Khmer translation) |
| ថ្លៃប៉ុន្មាន | thlay ponmaan | How much (does it cost)? | Wiktionary, how much (Khmer translation) |
| តើអ្នកនិយាយភាសាអង់គ្លេសទេ | taə nĕək niyiəy phiəsaa ʼɑngkleih tei | Do you speak English? | Wiktionary, do you speak English (Khmer translation) |
| ខ្ញុំមិនចេះនិយាយភាសាខ្មែរទេ | khñom mɨn ceh niyiəy phiəsaa khmae tei | I can't speak Khmer. | Wiktionary, I don't speak (Khmer translation) |
| តើអ្នកមកពីណា | taə nĕək mɔɔk pii naa | Where are you from? | Wiktionary, where are you from (Khmer translation) |
| ខ្ញុំចង់ទៅដើរលេង | khñom cɑng tɨw daə leeng | I want to go for a stroll. | Wikipedia, Khmer language § Syntax (verb phrase) |
| ខ្ញុំមិនជឿទេ | khñom mɨn cɨə tei | I don't believe it. | Wikipedia, Khmer language § Syntax (negation) |
| គាត់ទៅម្សិលមិញ | kŏət tɨw msəl mɨñ | He went yesterday. | Wikipedia, Khmer language § Syntax (past time) |
| គាត់ទៅហើយ | kŏət tɨw haəy | He has already left. | Wikipedia, Khmer language § Syntax (perfective ហើយ) |
| ស្អែកខ្ញុំនឹងទៅសាលារៀន | sʼaek khñom nɨng tɨw saalaa riən | Tomorrow I will go to school. | Wikipedia, Khmer language § Syntax (future នឹង) |
| លោកទៅណា | look tɨw naa | Where are you going? | Wikipedia, Khmer language § Syntax (questions) |
| លោកស្ដាប់បានទេ | look sdap baan tei | Can you understand? | Wikipedia, Khmer language § Syntax (questions) |
| ស្រីនោះស្អាតណាស់ | srəy nuh sʼaat nah | That girl is very pretty. | Wikipedia, Khmer language § Adjectives and adverbs |
| ព្រឹកនេះបងទៅណាខ្លះ | prɨk nih bɑɑng tɨw naa khlah | Where are you going this morning? | Wiktionary, ព្រឹក (usage example) |
| ឆ្កែពីរ | chkae pii | two dogs | Wikipedia, Khmer language § Nouns and pronouns |
| ម៉ោងប៉ុន្មានហើយ | maong ponmaan haəy | What time is it? | Wiktionary, what time is it (Khmer translation) |
| តើអ្នកមានអាយុប៉ុន្មានហើយ | taə nĕək miən ʼaayuʼ ponmaan haəy | How old are you? | Wiktionary, how old are you (Khmer translation) |
| ខ្ញុំត្រូវការគ្រូពេទ្យ | khñom trəw kaa kruu pɛɛt | I need a doctor. | Wiktionary, I need a doctor (Khmer translation) |
| ជួយហៅប៉ូលិសមក | cuəy haw poulih mɔɔk | Call the police! | Wiktionary, call the police (Khmer translation) |
| តើអ្នករស់នៅឯណា | taə nĕək rŭəh nɨw ʼae naa | Where do you live? | Wiktionary, where do you live (Khmer translation) |
| ខ្ញុំឈឺ | khñom chɨɨ | I'm sick. | Wiktionary, I'm sick (Khmer translation) |
| ខ្ញុំរងា | khñom rɔngiə | I'm cold. | Wiktionary, I'm cold (Khmer translation) |
| នឹកឯង | nɨk ʼaeng | I miss you. | Wiktionary, I miss you (Khmer translation) |
| ខ្ញុំអស់កម្លាំង | khñom ʼɑh kɑmlang | I'm tired. | Wiktionary, I'm tired (Khmer translation) |
| ខ្ញុំចង់ញ៉ាំបាយ | khñom cɑng ñam baay | I want to eat rice. | Composed: pattern ខ្ញុំ ចង់ + verb (Wikipedia, Khmer language § Syntax) |
| ខ្ញុំចង់ផឹកកាហ្វេ | khñom cɑng phək kaafee | I want to drink coffee. | Composed: pattern ខ្ញុំ ចង់ + verb (Wikipedia, Khmer language § Syntax) |
| ខ្ញុំចង់ទៅផ្សារ | khñom cɑng tɨw phsaa | I want to go to the market. | Composed: pattern ទៅ + place (Wikipedia, Khmer language § Syntax) |
| ខ្ញុំចង់រៀនភាសាខ្មែរ | khñom cɑng riən phiəsaa khmae | I want to learn Khmer. | Composed: pattern ខ្ញុំ ចង់ + verb (Wikipedia, Khmer language § Syntax) |
| ឆ្ងាញ់ណាស់ | chngañ nah | Very delicious! | Composed: pattern adjective + ណាស់ (Wikipedia, Khmer language § Adjectives and adverbs) |
| ថ្លៃណាស់ | thlay nah | Very expensive! | Composed: pattern adjective + ណាស់ (Wikipedia, Khmer language § Adjectives and adverbs) |
| តើផ្សារនៅឯណា | taə phsaa nɨw ʼae naa | Where is the market? | Composed: pattern of "where is the toilet" (wiktionary) |
| ខ្ញុំស្រេក | khñom sreek | I'm thirsty. | Composed: pattern of "I'm hungry" (wiktionary) |
| ខ្ញុំចូលចិត្តគុយទាវ | khñom coul cət kuy tiəw | I like kuyteav (noodle soup). | Composed: subject + verb + object (Wikipedia, Khmer language § Syntax) |
| តើមន្ទីរពេទ្យនៅឯណា | taə mŭəntii pɛɛt nɨw ʼae naa | Where is the hospital? | Composed: pattern of "where is the toilet" (wiktionary) |
| តើធនាគារនៅឯណា | taə thĕəʼniəkiə nɨw ʼae naa | Where is the bank? | Composed: pattern of "where is the toilet" (wiktionary) |
| ខ្ញុំត្រូវការទឹក | khñom trəw kaa tɨk | I need water. | Composed: pattern of "I need a doctor" (wiktionary) |
| ខ្ញុំត្រូវការថ្នាំ | khñom trəw kaa thnam | I need medicine. | Composed: pattern of "I need a doctor" (wiktionary) |
| ខ្ញុំឈឺក្បាល | khñom chɨɨ kbaal | I have a headache. | Composed: pattern of "I'm sick" (wiktionary) |
| ខ្ញុំហត់ | khñom hɑt | I'm tired (out of breath). | Composed: pattern of "I'm hungry" (wiktionary) |
| ខ្ញុំខ្លាច | khñom khlaac | I'm afraid. | Composed: pattern of "I'm hungry" (wiktionary) |
| ខ្ញុំរវល់ | khñom rɔvŭəl | I'm busy. | Composed: pattern of "I'm hungry" (wiktionary) |
| ខ្ញុំចង់ទិញមួក | khñom cɑng tɨñ muək | I want to buy a hat. | Composed: pattern ខ្ញុំ ចង់ + verb (Wikipedia, Khmer language § Syntax) |
| អាវនេះថ្លៃពេក | ʼaaw nih thlay peik | This shirt is too expensive. | Composed: noun + នេះ + adjective (Wikipedia, Khmer language § Adjectives and adverbs) |
| ថ្ងៃនេះក្ដៅណាស់ | thngay nih kdaw nah | It is very hot today. | Composed: pattern adjective + ណាស់ (Wikipedia, Khmer language § Adjectives and adverbs) |
| ផ្សារឆ្ងាយទេ | phsaa chngaay tei | Is the market far? | Composed: yes/no question with ទេ (Wikipedia, Khmer language § Syntax) |
| ឆ្មាពីរ | chmaa pii | two cats | Composed: pattern of "two dogs" (Wikipedia, Khmer language § Nouns and pronouns) |
| ខ្ញុំចូលចិត្តពណ៌ក្រហម | khñom coul cət pɔə krɑhɑɑm | I like the color red. | Composed: subject + verb + object (Wikipedia, Khmer language § Syntax) |
| ដំរីធំណាស់ | dɑmrəy thom nah | The elephant is very big. | Composed: pattern adjective + ណាស់ (Wikipedia, Khmer language § Adjectives and adverbs) |
| ខ្ញុំជាគ្រូបង្រៀន | khñom ciə kruu bɑngriən | I am a teacher. | Composed: noun + ជា + noun (Wiktionary, ជា, "to be") |
| តើអ្នកចង់ផឹកកាហ្វេទេ | taə nĕək cɑng phək kaafee tei | Do you want to drink coffee? | Composed: pattern of "do you speak English" (wiktionary) |
| សូមបើកទ្វារ | soum baək tviə | Please open the door. | Composed: សូម + verb, a polite request (Wiktionary, សូម) |

<!-- end of sentences -->

## Words for people

What these words mean, and when they are used, comes from their pages in Wiktionary:

- បង, ប្អូន, លោក, លោកស្រី, ពូ and មីង, also as “you”
- បាទ, the “yes” of men, and ចាស, the “yes” of women
- សំពះ, the sampeah: palms together in front of the chest, to greet or to leave with respect

## Which devices have a voice

Nothing is recorded. The app speaks with the Khmer voice of the device, if there is one. Read on 2026-12-23:

- **iPhone, iPad and Mac have none.** Khmer is not in Apple's lists of voices ([feature availability](https://www.apple.com/ios/feature-availability/)), and not among the 191 voices of a Mac with macOS 27.
- **Windows has none.** Khmer is not in Microsoft's list ([languages and voices](https://support.microsoft.com/en-us/windows/appendix-a-supported-languages-and-voices-4486e345-7730-53da-fcfe-55cc64300f01)).
- **Android can have one.** Khmer (Cambodia) is in Google's list for text-to-speech ([languages](https://support.google.com/accessibility/android/answer/11101402?hl=en)).

Without a voice there are no buttons to listen and no questions to listen to. Everything else is there.

## Checked and left out

- **តុកតុក**: in Wiktionary it is a form of តុកៗ, “knock knock”, not “tuk-tuk”.
- **ភាសាខ្មែរ** “Khmer language”: it has no page of its own. The course has ភាសា and ខ្មែរ, and puts them together in sentences.
- **No page in Wiktionary:**
  - ពងមាន់ (chicken egg), ជីតា (grandfather; តា is used), ព្រលានយន្តហោះ (airport), ចង់បាន, គិតលុយ, យឺតៗ, រួចរាល់, ផ្អែមល្ហែម
  - រដូវវស្សា (rainy season) and រដូវប្រាំង (dry season); រដូវ “season” is used
  - អ្នកបើកបរ (driver), អ្នកជិតខាង (neighbor)
  - សប្បាយចិត្ត (happy), ពិបាកចិត្ត (troubled), សោកសៅ (sad), ខកចិត្ត (disappointed)
  - យ៉ាងម៉េច (how), ប៉ុណ្ណា (how much), ហើយនិង (and)
  - អាម៉ុក (amok), ស្រាបៀរ (beer), ធុរេន (durian), ម្ហូបអាហារ (food)
  - រាល់ថ្ងៃ (every day), ខាងក្រោម (below), ពាក់កណ្ដាល (half); កន្លះ “half” is used
  - រាត្រីសួស្តី, សាយ័ណ្ហសួស្តី and ទិវាសួស្តី (good night, good evening, good afternoon) with ត. Good night is in the course as Wiktionary spells it: រាត្រីសួស្ដី
  - សូមស្វាគមន៍ (welcome; ស្វាគមន៍ is used), ត្រូវហើយ (that's right), ខួបកំណើត (birthday)
- **Another meaning in Wiktionary:** ហាង is “hot, pungent” there, not “shop”; ត្នោត is “sugar palm”, not “brown”.
- **Only named as another spelling:** ហេតុអី and ចម្អិន. The course has ហេតុអ្វី “why” and ចំអិន “to cook”.
- **Phrases:** the page “you're welcome” has one Khmer form, and its reading does not fit its spelling. “Nice to meet you” has no Khmer translation.
- **Left out so that nobody mixes them up:** តែ “but, only”, because តែ “tea” is in the course; ពង “egg”, because Wiktionary names “blister” and “boil” first.

## Letters on the screen

The fonts are in the repository, cut down to the signs that the app needs. Both are under the SIL Open Font License 1.1; the licenses are in [fonts/LICENSE.txt](fonts/LICENSE.txt).

- **Noto Serif Khmer**, © 2022 The Noto Project Authors
- **Fira Sans**, © 2012–2015 The Mozilla Foundation and Telefonica S.A.

The icons and the krama are drawn for this app.
