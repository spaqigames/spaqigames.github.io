// Builds one page per game (<id>/index.html) and sitemap.xml.
// Run from the site root:  node tools/build-pages.mjs
// Game text comes from tools/desc/<id>.txt (the Play Store full description).
// Screenshots live in img/<id>/1.jpg, 2.jpg ...
// When a game goes live on Play, change its status here AND in index.html, then rerun.
import fs from "node:fs";
import path from "node:path";
import { buildSpellingLists } from "./build-spelling-lists.mjs";

const SITE = "https://spaqigames.github.io";
const YT_CHANNEL = "https://www.youtube.com/channel/UCo7da2hQ9MoqaId3OvBrw-Q";

// title = what shows in Google results: game name + the words people search for.
const GAMES = [
  {id:"big-bass-chuck", name:"Big Bass Chuck", pkg:"bigbasschuck", yt:"lF2-GQLeyz8", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Big Bass Chuck – 3D Fishing Game for Android",
   genre:["Fishing","Simulation","Sports"],
   meta:"Free 3D fishing game for Android. Fish 280+ real places built from real maps, from Lake Erie to Loch Ness, with lake monsters, Sasquatch and plenty of jokes."},
  {id:"wally", name:"Wally and the Wobblelands", pkg:"wally", yt:"Oy1qVvWPEck", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Wally and the Wobblelands – Retro Side-Scrolling Action RPG for Android",
   genre:["Action","Adventure","Platformer","RPG"],
   meta:"A funny retro side-scrolling action RPG for Android in the classic Monster World style: 20 chapters, 20 bosses, swords, spells and offline play."},
  {id:"eldimir-keepers", name:"Eldimir: Keepers of the Light", pkg:"eldimirkeepers", yt:"3RtMaeiSxco", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Eldimir: Keepers of the Light – 3D Tower Defense Game for Android",
   genre:["Tower defense","Strategy"],
   meta:"A funny, gentle 3D tower defense game for Android: 14 chapters, 8 towers with upgrade choices, a wizard, a very good snail, and bosses who are redeemed, not destroyed."},
  {id:"pip", name:"Pip & the Mumblewood", pkg:"pipwizard", yt:"-UE1Xa0MGX8", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Pip & the Mumblewood – Funny Wizard Adventure Game for Android",
   genre:["Adventure","Action","Puzzle"],
   meta:"A funny top-down wizard adventure for Android: 14 chapters of dungeons, puzzles and boss fights, five spells, dance-offs and a stolen moon. Plays offline."},
  {id:"eldimir", name:"Eldimir & Mossback", pkg:"eldimir", yt:"nrk4Mkl9e9g", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Eldimir & Mossback – 3D Wizard Adventure Game for Android",
   genre:["Adventure","Action"],
   meta:"A magical, funny 3D adventure for Android: an old wizard and his dog-sized snail bring the light back to an enchanted forest. 14 chapters, 5 bosses, Christian faith themes."},
  {id:"lil-ribbit", name:"Lil' Ribbit", pkg:"lilribbit", yt:"N5pKOyZUUV8", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Lil' Ribbit – 3D Frog Pet Game for Kids on Android",
   genre:["Virtual pet","Casual","Kids"],
   meta:"A 3D virtual pet game for kids on Android: hatch an egg, raise a tadpole and grow your own silly frog. Your pet never dies. Pond Adventure, mini-games and 40 jokes."},
  {id:"lil-ribbit-2", name:"Lil' Ribbit 2", pkg:"lilribbit2", yt:"hKwjEPnQjnY", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Lil' Ribbit 2: The Great Giggle Heist – 3D Frog Platformer for Android",
   genre:["Platformer","Adventure","Kids"],
   meta:"A big, silly 3D frog platformer for Android: 10 worlds, 30 levels, 10 bosses and 12 hats. Rescue the tadpoles and stop Snivelwart the sneezing toad wizard."},
  {id:"lil-ribbit-2d", name:"Lil' Ribbit 2D: Big Adventure", pkg:"lilribbit2d", yt:"fQJMmAGTXGY", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Lil' Ribbit 2D: Big Adventure – Frog Platformer for Kids on Android",
   genre:["Platformer","Adventure","Kids"],
   meta:"A side-scrolling frog platformer for kids on Android: 15 levels, 5 worlds, 5 silly bosses and 75 baby Wigglets to rescue. Dress up your frog with hats and real-frog colours."},
  {id:"capital-quest", name:"Capital Quest", pkg:"statesandcapitals", yt:"09aeS_hQgv0", status:"live", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Capital Quest – US State Capitals Quiz Game for Android",
   genre:["Trivia","Educational","Geography"],
   meta:"Learn all 50 US state capitals on a real map, then world capitals and flags. Daily challenge, map quiz and custom quizzes for teachers and parents. Android, works offline."},
  {id:"birdwatch", name:"Songbird Safari", pkg:"birdwatch", yt:"T767CXsbol0", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Songbird Safari – Relaxing 3D Birdwatching Game with Real Bird Songs",
   genre:["Simulation","Educational","Nature"],
   meta:"A calm 3D birdwatching game for Android: 11 places from woodland trails to a Japanese garden, 100 real bird species from around the world, real recorded bird songs, a field guide, birdsong sleep sounds and a bird alarm clock."},
  {id:"frogeffects", name:"FrogEffects", pkg:"frogeffects", yt:"50kgJY3Cljk", status:"early", app:true, category:"EducationalApplication", langWhere:"About", langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"FrogEffects – 3D Frogs with Real Frog Calls and Facts",
   genre:["Education","Science","Animals"],
   meta:"Meet 52 species of frogs and toads in 3D on Android. Tap for facts, hear each species' real recorded call, take the frog quiz, and fall asleep or wake up to real frog calls. Great for kids and teachers."},
  {id:"kitchen-catastrophe", name:"Kitchen Catastrophe", pkg:"kitchencatastrophe", yt:"p6combgngYM", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Kitchen Catastrophe – 3D Cooking Game for Kids on Android",
   genre:["Cooking","Action","Kids"],
   meta:"A funny 3D cooking game for kids: cook 20 real recipes with mini-games, then fight the food that comes alive. Real recipe cards to make at home. Android and Chromebook."},
  {id:"petalwing", name:"Petalwing: My Butterfly Garden", pkg:"petalwing", yt:"hTV5OB6ZlBM", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Petalwing – Butterfly Pet Game for Kids on Android",
   genre:["Simulation","Pets","Educational","Kids"],
   meta:"Raise a real butterfly from egg to caterpillar, chrysalis and wings. 8 real species, 8 gardens, 6 mini-games and real butterfly facts. A gentle 3D pet game for kids on Android."},
  {id:"prism-wings", name:"Prism Wings", pkg:"prismwings", yt:"hGLbEV_9uNg", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Prism Wings – Butterfly Rail Shooter Game for Android",
   genre:["Action","Shooter","Arcade","Fantasy"],
   meta:"A magical 3D rail-flight shooter: fly a butterfly through 10 realms and 20 levels, lock on with homing darts, cast colourful spells and beat 10 bosses. Controller support."},
  {id:"datewake", name:"DateWake", pkg:"datewake", yt:"VHJtuRPDDC8", status:"later", app:true, category:"UtilitiesApplication", langWhere:"About, at the bottom of the calendar", langs:["en","es","pt","fr","de","it","pl","hr","fil","vi","ko","lt","sk","sl","ro","hu"],
   title:"DateWake – Alarm Clock for Specific Dates, with Calendar",
   genre:["Productivity","Alarm clock","Calendar"],
   meta:"An Android alarm clock that rings at different times on different dates: shifts, flights, every-other-week trash day. Calendar, birthdays, holidays. No ads, no tracking."},
  {id:"scorebloom", name:"Scorebloom", pkg:"scorebloom", yt:"G2iwVVErqb0", status:"soon", app:true, category:"MultimediaApplication", price:"2.49",
   langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","uk","fi","et","lv","lt","sk","sl","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   links:[["#tutorials","Video tutorials"],["guide.html","User guide"],["terms.html","Terms of use"]],
   tutorials:{list:"PLQL9aCaOWSgg", title:"Learn Scorebloom", note:"Nine short videos, from your first score to sharing it. There's no narration: on-screen captions walk you through each step while the music plays.", eps:[
     ["xjxTyVUxXrQ","Your first score in 2 minutes"],
     ["xB53NCXMnyM","Writing notes by touch"],
     ["2WbeOsNkZ5E","Chords, the piano and two voices"],
     ["QXwU4gAgADQ","Fixing mistakes and moving things around"],
     ["GBOnbrIFkHo","How loud? Dynamics and hairpins"],
     ["Nm3GMEBoeKA","Articulations, slurs, text and lyrics"],
     ["-_ZjZEx1qIA","Tempo, repeats and endings"],
     ["35cNqWpydus","Band and orchestra: instruments, concert pitch and parts"],
     ["_EFe0PkNr8c","Hear it, practise it, share it"]]},
   title:"Scorebloom – Music Notation and Sheet Music Editor for Android",
   genre:["Music","Sheet music","Notation"],
   meta:"Write sheet music by touch on Android: 52 instruments, band and orchestra templates, dynamics, lyrics, real-instrument playback, printed parts, and MusicXML, MIDI, PDF and WAV export. One price, no ads."},
  {id:"drawloft", name:"DrawLoft", pkg:"sketchbloom", extra:"<p class=\"beta-note\"><b>DrawLoft used to be called Sketchbloom.</b> Another drawing app with nearly the same name reached Google Play's public store before ours, so we changed our name to avoid mix-ups. It's the same app, and your drawings are safe.</p>", yt:"80tzVSS0Ik4", status:"soon", app:true, category:"DesignApplication", price:"2.49",
   langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","uk","fi","et","lv","lt","sk","sl","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   links:[["#tutorials","Video tutorials"],["guide.html","User guide"],["terms.html","Terms of use"]],
   tutorials:{list:"PLMJ_u2T2n7Qc", title:"Learn DrawLoft", note:"Fourteen short videos, from your first drawing to saving and sharing it, with on-screen captions for each step.", eps:[
     ["OgwG0aQGj5s","Your first drawing"],
     ["P-RzNwDIYlY","Brushes: pencils, paint and ink"],
     ["--UPjQL-Dv4","Wet paint and blending"],
     ["q1aqihx_5ec","Layers made easy"],
     ["b1iTT2ETVQY","Colours, palettes and harmony"],
     ["m8SnA0ypu6c","Symmetry and perspective"],
     ["RJ4-PfX9EMw","Pixel art from scratch"],
     ["9ka8cnwOGYo","Animate it: frames, onion skin and GIFs"],
     ["HTo5f48SN7k","Turn into… any art style"],
     ["RZtL_8K6_-0","Make a comic: panels and speech bubbles"],
     ["KRNcnNMmKW4","Layer masks and tone curves"],
     ["z_tTQMq2954","Photoshop files, print sizes and PDF"],
     ["lIR8XEEjad8","For kids: Simple mode, coloring pages and lessons"],
     ["CIiDeMY-zlk","Saving, exporting and backing up"]]},
   title:"DrawLoft: Sketch & Paint – Drawing App for Android Tablets and Phones",
   genre:["Art & Design","Drawing","Painting"],
   meta:"Draw and paint on your Android tablet or phone with 38 real brushes, stylus pressure, layers, comics, pixel art, animation, coloring pages and kids mode. One price, no ads, no internet needed."},
  {id:"mach-strike", name:"Mach Strike", pkg:"machstrike", status:"later", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Mach Strike – Fighter Jet Combat Game with 140+ Real Jets for Android",
   genre:["Action","Flight","Shooter"],
   meta:"Fly 140+ real fighter jets, bombers and drones: dogfight any air force, fly two campaigns and a near-future air war. 3D arcade jet combat for Android, plays offline."},
  {id:"element-quest", name:"Element Quest", pkg:"elementquest", yt:"iMkUx6Yh_Vk", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Element Quest – Periodic Table Quiz and Atom Builder for Android",
   genre:["Educational","Trivia","Chemistry"],
   meta:"Learn the periodic table: element symbols, names, families and atoms, step by step. Atom builder, trends, daily challenge and custom class lists. Android."},
  {id:"formula-quest", name:"Formula Quest", pkg:"formulaquest", yt:"DQ8O64IkThc", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Formula Quest – Chemistry Equations and Formulas Practice for Android",
   genre:["Educational","Trivia","Chemistry"],
   meta:"Balance chemical equations, build compounds, learn formulas, ions and pH, one step at a time. Chemistry practice for students on Android."},
  {id:"body-quest", name:"Body Quest", pkg:"bodyquest", yt:"kQdASx9Kgfc", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Body Quest – Human Body 3D Anatomy Quiz for Android",
   genre:["Educational","Trivia","Science"],
   meta:"Explore a 3D human body and learn bones, organs, muscles and body systems. Turn it, tap it, then quiz yourself. Anatomy for kids and students on Android."},
  {id:"orbit-quest", name:"Orbit Quest", pkg:"orbitquest", yt:"js23uRTZwJE", status:"early", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Orbit Quest – 3D Solar System and Space Quiz for Android",
   genre:["Educational","Trivia","Space"],
   meta:"Fly through a 3D solar system and learn the planets, moons and dwarf planets. Space facts, quizzes and a daily challenge for kids and students on Android."},
  {id:"note-quest", name:"Note Quest", pkg:"notequest", yt:"17cywMU-11k", status:"early", app:false,
   langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Note Quest – Learn to Read Music: Treble and Bass Clef Notes",
   genre:["Educational","Music","Trivia"],
   meta:"Learn to read music: treble and bass clef notes, ledger lines, sharps and flats, rhythms and music symbols. Note Rush game and a piano that plays every note."},
  {id:"clock-coin", name:"Clock & Coin Quest", pkg:"clockcoin", yt:"Hl0NF5yAcUU", status:"early", app:false,
   title:"Clock & Coin Quest – Learn to Tell Time and Count Money",
   genre:["Educational","Math","Kids"],
   langs:["en","es","pt","fr","de","it","nl","el","hr","sq","fi","et","lv","lt","sk","sl","hi","id","ja","ko","zh-TW","tr","vi"],
   meta:"Learn to tell time and count money with real clocks, coins and bills: U.S. dollars, euros, pounds, pesos, rupees, yen and more. Set the clock, shop with coins and make change, with questions read aloud. A kids' math game on Android."},
  {id:"times-quest", name:"Times Table Quest", pkg:"timesquest", yt:"nObLc8MQn_I", status:"soon", app:false,
   langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Times Table Quest – Multiplication Practice Game for Kids",
   genre:["Educational","Math","Kids"],
   meta:"Beat monsters with your times tables! Multiplication and division practice plus skip counting, Roman numerals and fractions. A math game for kids on Android."},
  {id:"spelling-quest", name:"Spelling Quest", pkg:"spellingquest", yt:"YDxxuSoBavQ", status:"early", app:false,
   title:"Spelling Quest – Weekly Spelling List Practice for Kids",
   genre:["Educational","Spelling","Kids"],
   extra:`<section class="how" style="margin:18px 0;padding:14px 18px;border:1px solid var(--line);border-radius:14px;background:var(--card)"><h2 style="margin:0 0 .3rem;font-size:1.15rem">📝 Free spelling lists for the whole school year</h2><p style="margin:.3rem 0">36 weekly lists for every grade from Kindergarten to 8th grade, sorted by phonics pattern, with review weeks. Copy any list into Spelling Quest in two taps.</p><p style="margin:.3rem 0"><a href="lists/"><b>See all the lists →</b></a> &nbsp;<a href="lists/grade-k/">K</a> · <a href="lists/grade-1/">1st</a> · <a href="lists/grade-2/">2nd</a> · <a href="lists/grade-3/">3rd</a> · <a href="lists/grade-4/">4th</a> · <a href="lists/grade-5/">5th</a> · <a href="lists/grade-6/">6th</a> · <a href="lists/grade-7/">7th</a> · <a href="lists/grade-8/">8th</a></p></section>`,
   links:[["lists/","Free spelling lists"]],
   meta:"Practice this week's spelling list: hear each word read aloud, then spell it. Teacher and parent word lists with share codes, plus Dolch and Fry sight words."},
  {id:"liberty-quest", name:"Liberty Quest", pkg:"libertyquest", yt:"QHLwA7gt8Z4", status:"early", app:false, langs:["en","es","zh-CN","zh-TW","vi","fil","ar","fr","ko","ru","de","pt","hi","ht","pl","ja","it","ur","fa"],
   title:"Liberty Quest – U.S. Presidents and American History Quiz",
   genre:["Educational","Trivia","History"],
   meta:"Learn the U.S. presidents in order, the 13 colonies, the Bill of Rights, the Constitution and other founding documents, and key dates of American history. Quiz game for students on Android, in English or Spanish."},
  {id:"iron-vesper", name:"Iron Vesper", pkg:"ironvesper", yt:"PXEtqt5OC74", ytDate:"2026-12-27", status:"early", app:false,
   title:"Iron Vesper – Flying Robot Shooter Game for Android",
   genre:["Action","Shooter","Sci-fi"],
   meta:"A 3D robot shooter for Android: fly a winged war robot whose back weapons track and shoot by themselves. 20 missions, 10 giant bosses, touch or controller, plays offline."},
  {id:"dino-quest", name:"Dino Quest", pkg:"dinoquest", yt:"ETUUJgSDyB4", ytDate:"2026-12-26", status:"early", app:false,
   title:"Dino Quest – Dinosaur and Prehistoric Animal Quiz for Kids on Android",
   genre:["Educational","Trivia","Dinosaurs"],
   meta:"Learn 92 dinosaurs and prehistoric animals: names and what they mean, sizes, periods, fossils and fossil science. Fossil dig, timeline, size showdown, daily challenge and class codes. Android."},
  {id:"fraction-quest", name:"Fraction Quest", pkg:"fractionquest", yt:"o8BZ0U_snmw", ytDate:"2026-12-26", status:"early", app:false,
   title:"Fraction Quest – Fractions Practice Game for Kids on Android",
   genre:["Educational","Math","Fractions"],
   meta:"Learn fractions step by step: shade pies and bars, number lines, equivalent fractions, comparing, mixed numbers, adding, multiplying, dividing, decimals and percents. Android."},
  {id:"addsub-quest", name:"Add & Subtract Quest", pkg:"addsubquest", yt:"4hllohy9pCI", ytDate:"2026-12-26", status:"early", app:false,
   title:"Add & Subtract Quest – Addition and Subtraction Game for Kids on Android",
   genre:["Educational","Math","Addition","Subtraction"],
   meta:"Practice adding and subtracting step by step: ten frames, number bonds, make 10, number line hops, tens and ones, carrying, borrowing, three-digit numbers, mental math and word problems. Android."},
  {id:"animal-quest", name:"Animal Quest", pkg:"animalquest", yt:"ai61cgZKQGw", ytDate:"2026-12-26", status:"soon", app:false,
   title:"Animal Quest – Animal Quiz for Kids on Android",
   genre:["Educational","Trivia","Animals","Science"],
   meta:"Meet 88 animals: habitats, baby animal names, food chains, life cycles, mammals, birds, reptiles, sea life and bugs, hide and seek and animal science for kids. Android."},
  {id:"timeline-quest", name:"Timeline Quest", pkg:"timelinequest", yt:"ama6aqqCdE4", ytDate:"2026-12-26", status:"early", app:false,
   title:"Timeline Quest – History Timeline Quiz for Kids and Families on Android",
   genre:["Educational", "Trivia", "History"],
   meta:"Which came first? Put 119 moments in history in order, from the first farms to helicopters on Mars, and build your own timeline. Android."},
  {id:"earth-quest", name:"Earth Quest", pkg:"earthquest", yt:"4vgE1aTv2l8", ytDate:"2026-12-26", status:"early", app:false,
   title:"Earth Quest – Rocks, Clouds and Volcanoes Quiz for Kids on Android",
   genre:["Educational", "Trivia", "Science"],
   meta:"Rocks, minerals, clouds, storms, landforms and volcanoes: name them, find the parts and put nature in order. Android."},
  {id:"mythology-quest", name:"Mythology Quest", pkg:"mythologyquest", yt:"PUxmlLr4HRM", ytDate:"2026-12-26", status:"soon", app:false,
   title:"Mythology Quest – Greek, Roman, Norse and Egyptian Myths Quiz on Android",
   genre:["Educational", "Trivia", "Mythology"],
   meta:"Meet 69 gods, heroes and monsters of Greece, Rome, the Norse lands and Egypt, with riddles, match-ups and famous stories. Android."},
  {id:"subnet-quest", name:"Subnet Quest", pkg:"subnetquest", yt:"dfuP1ILQZjE", ytDate:"2026-12-26", status:"early", app:false,
   title:"Subnet Quest – IPv4 Subnetting Practice and Subnet Calculator on Android",
   genre:["Educational", "Networking", "IT"],
   meta:"Learn IPv4 subnetting step by step: masks, hosts, ranges and gateways, with worked answers and a subnet calculator. Android."},
  {id:"port-quest", name:"Port Quest", pkg:"portquest", yt:"vw9xt8nYxjk", ytDate:"2026-12-26", status:"early", app:false,
   title:"Port Quest – Common TCP and UDP Port Numbers Quiz on Android",
   genre:["Educational", "Networking", "IT"],
   meta:"Which door is 443? Learn 72 common TCP and UDP ports with riddles, match-ups, typing drills and firewall problems. Android."},
  {id:"quantum-quest", name:"Quantum Quest", pkg:"quantumquest", yt:"MDGAzugdMlU", ytDate:"2026-12-26", status:"early", app:false,
   title:"Quantum Quest – Physics Quiz from Forces to Quarks on Android",
   genre:["Educational", "Trivia", "Science"],
   meta:"Physics one step at a time: forces, light, simple machines, Newton, electricity, relativity and the quantum world. Android."},
  {id:"sign-quest", name:"Sign Quest", pkg:"signquest", yt:"YNTRxn_5qb8", ytDate:"2026-12-26", status:"early", app:false,
   title:"Sign Quest – Learn the ASL Alphabet and First Signs on Android",
   genre:["Educational", "Language", "Kids"],
   meta:"Learn the ASL alphabet with clear hand drawings, read and spell words with your hands, and pick up numbers and 51 first signs. Android."},
  {id:"measure-quest", name:"Measure Quest", pkg:"measurequest", yt:"8vGDHnd0JK0", ytDate:"2026-12-29", status:"soon", review:true, app:false,
   title:"Measure Quest – Metric and US Units, Rulers and Conversions Quiz on Android",
   genre:["Educational", "Math", "Kids"],
   meta:"Read rulers, scales, thermometers and jugs, convert metric and US units, and make a really good guess. Android."},
  {id:"grammar-quest", name:"Grammar Quest", pkg:"grammarquest", yt:"MWpXI4xXjNU", ytDate:"2026-12-29", status:"soon", review:true, app:false,
   title:"Grammar Quest – Nouns, Verbs, Commas and Punctuation Quiz on Android",
   genre:["Educational", "Word", "Kids"],
   meta:"Hunt for nouns and verbs, drop commas, rescue capital letters and fix mistakes in real sentences. Android."},
  {id:"vocab-quest", name:"Vocab Quest", pkg:"vocabquest", yt:"Y4PNMSi9yTs", ytDate:"2026-12-29", status:"soon", review:true, app:false,
   title:"Vocab Quest – Vocabulary, Synonyms, Prefixes and Roots Quiz on Android",
   genre:["Educational", "Word", "Kids"],
   meta:"Learn stronger words, build them from prefixes and roots, and work out hard words from clues. Android."},
  {id:"typing-quest", name:"Typing Quest", pkg:"typingquest", yt:"xT0vGm8gduA", ytDate:"2026-12-29", status:"coming", app:false,
   title:"Typing Quest – Learn Touch Typing with Lessons and Games on Android",
   genre:["Educational", "Word", "Kids"],
   meta:"Learn to type two keys at a time, catch falling words and watch your speed grow. Android."},
  {id:"butterfly-safari", name:"Butterfly Safari", pkg:"butterflysafari", status:"coming", app:false, langs:["en","es","pt","fr","de","it","nl","pl","hr","sq","el","tr","ru","id","fil","vi","th","hi","ar","he","ja","ko","zh-CN","zh-TW","fi","et","lv","lt","sk","sl","uk","ur","bn","ms","sv","da","nb","ro","cs","hu","fa","sw","ig","ml","ta","rw","rn","mg","ceb","ca"],
   title:"Butterfly Safari – Relaxing 3D Butterfly Watching Game and Field Guide",
   genre:["Simulation","Educational","Nature"],
   meta:"A calm 3D butterfly game for Android: 72 real butterflies and moths, every caterpillar and chrysalis, eight places from a flower garden to a Japanese garden, a 3D field guide, sleep sounds and a nature alarm."},
];

// The languages translated games play in (same list as i18n.js in each game). [BCP-47 code, English name, own name]
// langs: true = all of LANGS; an array of codes = only those (e.g. ["en","es"]).
const gameLangs = g => g.langs === true ? LANGS : Array.isArray(g.langs) ? [...LANGS, ...MORE_LANGS].filter(l => g.langs.includes(l[0])) : [];
const LANGS = [["en","English","English"],["es","Spanish","Español"],["pt","Portuguese","Português"],["fr","French","Français"],["de","German","Deutsch"],
  ["it","Italian","Italiano"],["nl","Dutch","Nederlands"],["pl","Polish","Polski"],["hr","Croatian","Hrvatski"],["sq","Albanian","Shqip"],["el","Greek","Ελληνικά"],["tr","Turkish","Türkçe"],
  ["ru","Russian","Русский"],["id","Indonesian","Bahasa Indonesia"],["fil","Filipino","Filipino"],["vi","Vietnamese","Tiếng Việt"],["th","Thai","ไทย"],
  ["hi","Hindi","हिन्दी"],["ar","Arabic","العربية"],["he","Hebrew","עברית"],["ja","Japanese","日本語"],["ko","Korean","한국어"],["zh-CN","Chinese (Simplified)","简体中文"],["zh-TW","Chinese (Traditional)","繁體中文"]];
// Newer euro-zone languages (Clock & Coin first); a game lists them by code in langs.
const MORE_LANGS = [["fi","Finnish","Suomi"],["et","Estonian","Eesti"],["lv","Latvian","Latviešu"],["lt","Lithuanian","Lietuvių"],["sk","Slovak","Slovenčina"],["sl","Slovenian","Slovenščina"],["uk","Ukrainian","Українська"],["ur","Urdu","اردو"],["bn","Bengali","বাংলা"],["ms","Malay","Bahasa Melayu"],["sv","Swedish","Svenska"],["da","Danish","Dansk"],["nb","Norwegian","Norsk"],["ro","Romanian","Română"],["cs","Czech","Čeština"],["hu","Hungarian","Magyar"],["ht","Haitian Creole","Kreyòl ayisyen"],["fa","Persian","فارسی"],["sw","Swahili","Kiswahili"],["ig","Igbo","Igbo"],["ml","Malayalam","മലയാളം"],["ta","Tamil","தமிழ்"],["rw","Kinyarwanda","Ikinyarwanda"],["rn","Kirundi","Ikirundi"],["mg","Malagasy","Malagasy"],["ceb","Cebuano","Cebuano"],["ca","Catalan","Català"]];

const esc = s => String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");

// Play listing text -> HTML: blank-line paragraphs, ALL CAPS lines become headings, "• " lines become lists.
function descHtml(txt) {
  const out = []; let list = null;
  const flush = () => { if (list) { out.push(`<ul>${list.join("")}</ul>`); list = null; } };
  for (const raw of txt.split("\n")) {
    const line = raw.trim();
    if (!line) { flush(); continue; }
    if (line.startsWith("•")) { (list ??= []).push(`<li>${esc(line.slice(1).trim())}</li>`); continue; }
    flush();
    if (/^[A-Z0-9 ,'&!./-]+$/.test(line) && /[A-Z]{3}/.test(line)) {
      const t = line.toLowerCase().replace(/^./, c => c.toUpperCase()).replace(/\bus\b/g,"US").replace(/\b3d\b/gi,"3D");
      out.push(`<h2>${esc(t)}</h2>`);
    } else out.push(`<p>${esc(line)}</p>`);
  }
  flush();
  return out.join("\n");
}

const playUrl = g => `https://play.google.com/store/apps/details?id=com.spaqigames.${g.pkg}`;
const statusText = {live:"Out now on Google Play", early:"In early access on Google Play", soon:"Early access on Google Play very soon", later:"Coming to Google Play later", coming:"Coming soon to Google Play"};
const PLAY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.6v18.8c0 .4.4.7.8.5L21 12.5c.4-.2.4-.8 0-1L4.8 2.1c-.4-.2-.8.1-.8.5Z"/></svg>';
const BETA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2h6v2h-1v5.2l5.6 9.7A2 2 0 0 1 17.9 22H6.1a2 2 0 0 1-1.7-3.1L10 9.2V4H9Zm3 9.6L8.5 17h7Z"/></svg>';
const GROUP = "https://groups.google.com/g/spaqigames"; // the beta testers' Google Group: joining it is what lets Play's closed tests accept them (all beta games)
const testHref = g => `https://play.google.com/apps/testing/com.spaqigames.${g.pkg}`; // Play closed-test opt-in: works once the tester's Google account is on the list
const betaHref = g => "mailto:SpaqiGames@gmail.com?subject=" + encodeURIComponent(`Beta tester: ${g.name}`) + "&amp;body=" + encodeURIComponent(`Hi SpaqiGames,\n\nI'd like to beta test ${g.name}.\n\nThe Google account email I use on the Play Store (needed to add me as a tester):\n\nMy device (phone/tablet model, optional):\n\nThanks!`);
const YT_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .6 12a31 31 0 0 0 .4 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-4.8 31 31 0 0 0-.4-4.8ZM9.7 15.1V8.9l5.8 3.1Z"/></svg>';

const CSS = `:root{--bg:#f4f8f2;--card:#fff;--ink:#1d2a1f;--soft:#56655a;--line:#dbe5d8;--accent:#2f8f3a;--accent-ink:#fff;--soon:#b86b00;--soon-bg:#fff2dd;--yt:#d62828}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#121714;--card:#1b221d;--ink:#e8efe8;--soft:#a3b2a6;--line:#2c3830;--accent:#4cb55a;--accent-ink:#08130a;--soon:#ffb24d;--soon-bg:#3a2a10}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent)}
.top{max-width:920px;margin:0 auto;padding:14px 16px 0;font-size:.95rem}
.top a{text-decoration:none;font-weight:600}
main{max-width:920px;margin:0 auto;padding:8px 16px 40px}
.head{display:flex;gap:16px;align-items:center;margin:10px 0 14px}
.head img{width:88px;height:88px;border-radius:20px;flex:none;box-shadow:0 2px 10px rgba(0,0,0,.15)}
h1{margin:0;font-size:clamp(1.5rem,5vw,2.2rem);line-height:1.2}
.tagline{margin:.2rem 0 0;color:var(--soft)}
.tag{display:inline-block;margin-top:6px;font-size:.8rem;font-weight:700;padding:2px 10px;border-radius:999px;background:var(--soon-bg);color:var(--soon)}
.tag.live{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--accent)}
.acts{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 18px}
.btn{display:inline-flex;align-items:center;gap:.45rem;padding:.65rem 1.1rem;border-radius:999px;font-weight:600;text-decoration:none;font-size:1rem}
.btn svg{width:18px;height:18px;fill:currentColor}
.btn-play{background:var(--accent);color:var(--accent-ink)}
.btn-yt{background:var(--yt);color:#fff}
.btn-beta{background:transparent;color:var(--accent);box-shadow:inset 0 0 0 2px var(--accent)}
.beta-note{margin:.6rem 0 0;font-size:.92rem;color:var(--soft)}
ol.beta-note{padding-left:1.3rem}ol.beta-note li{margin:.25rem 0}
.vid{position:relative;aspect-ratio:16/9;background:#000;cursor:pointer;border:0;padding:0;width:100%;display:block;border-radius:14px;overflow:hidden}
.vid img{width:100%;height:100%;object-fit:cover;display:block;opacity:.92}
.vid .pl{position:absolute;inset:0;margin:auto;width:72px;height:50px;border-radius:12px;background:var(--yt);display:grid;place-items:center}
.vid .pl::after{content:"";border-left:18px solid #fff;border-top:11px solid transparent;border-bottom:11px solid transparent;margin-left:4px}
iframe.vid{border:0}
.tuts{margin:28px 0}.tut-grid{list-style:none;padding:0;margin:14px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}
.tut-grid .vid{border-radius:10px}.tut-grid .pl{width:52px;height:36px;border-radius:9px}.tut-grid .pl::after{border-left-width:14px;border-top-width:8px;border-bottom-width:8px}
.tut-grid .tt{display:block;margin-top:6px;font-size:.95em;line-height:1.35}
.novid{aspect-ratio:16/9;display:grid;place-items:center;border-radius:12px;margin:18px 0;background:linear-gradient(135deg,#cfe8c9,#a9d6f5);color:#1d2a1f;font-weight:600;font-size:20px}
.shots{display:grid;grid-template-columns:repeat(auto-fill,minmax(var(--w,380px),1fr));gap:10px;margin:18px 0}
.shots.tall{--w:180px}
@media (max-width:420px){.shots{--w:100%}.shots.tall{--w:150px}}
.shots img{width:100%;height:auto;display:block;border-radius:10px;border:1px solid var(--line)}
article h2{font-size:1.15rem;margin:1.6rem 0 .4rem}
article p{margin:.6rem 0}
article ul{margin:.4rem 0;padding-left:1.3rem}
article li{margin:.2rem 0}
.more{margin-top:2.4rem;border-top:1px solid var(--line);padding-top:1rem}
.more ul{columns:2 230px;padding-left:1.1rem}
.langs{margin:28px 0;padding:14px 18px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.langs h2{margin:0 0 .3rem;font-size:1.15rem}.langs p{margin:.3rem 0 .6rem}
.lang-list{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}
.lang-list li{padding:2px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--line);font-size:.92rem}
.langs-soon{margin:24px 0;color:var(--soft)}
footer{font-size:.9rem;color:var(--soft);margin-top:1.5rem}`;

const VIDEO_JS = `document.addEventListener("click",e=>{const b=e.target.closest(".vid[data-yt]");if(!b)return;const f=document.createElement("iframe");f.className="vid";f.src="https://www.youtube-nocookie.com/embed/"+b.dataset.yt+"?autoplay=1&rel=0";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.title=b.getAttribute("aria-label");b.replaceWith(f)});`;

function page(g) {
  const url = `${SITE}/${g.id}/`;
  const txt = fs.readFileSync(`tools/desc/${g.id}.txt`, "utf8").trim();
  const shots = fs.readdirSync(`img/${g.id}`).filter(f => f.endsWith(".jpg")).sort();
  const dims = shots.map(f => { const b = fs.readFileSync(`img/${g.id}/${f}`); return jpegSize(b); });
  const tall = dims[0] && dims[0].h > dims[0].w;
  const ogImage = g.yt ? `https://i.ytimg.com/vi/${g.yt}/maxresdefault.jpg` : `${SITE}/img/${g.id}/${shots[0]}`;
  const tagline = txt.split("\n")[0];
  const ld = {
    "@context":"https://schema.org",
    "@type": g.app ? "MobileApplication" : ["VideoGame","MobileApplication"],
    name: g.name, url, description: g.meta,
    image: `${SITE}/img/${g.id}.png`,
    screenshot: shots.map(f => `${SITE}/img/${g.id}/${f}`),
    operatingSystem:"Android",
    applicationCategory: g.app ? g.category : "GameApplication",
    ...(g.app ? {} : {genre: g.genre, gamePlatform:"Android"}),
    ...(g.langs ? {inLanguage: gameLangs(g).map(l => l[0])} : {}),
    author:{"@type":"Organization", name:"SpaqiGames", url:`${SITE}/`},
    publisher:{"@type":"Organization", name:"SpaqiGames", url:`${SITE}/`},
    ...(g.status==="live"||g.status==="early" ? {installUrl: playUrl(g), offers:{"@type":"Offer", price:g.price ?? "0", priceCurrency:"USD"}} : {}),
    ...(g.yt ? {trailer:{"@type":"VideoObject", name:`${g.name} trailer`, description:g.meta,
       thumbnailUrl:`https://i.ytimg.com/vi/${g.yt}/maxresdefault.jpg`, embedUrl:`https://www.youtube.com/embed/${g.yt}`,
       contentUrl:`https://www.youtube.com/watch?v=${g.yt}`, uploadDate:g.ytDate ?? "2026-11-01"}} : {}),
  };
  const crumbs = {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:[
    {"@type":"ListItem",position:1,name:"SpaqiGames",item:`${SITE}/`},
    {"@type":"ListItem",position:2,name:g.name,item:url}]};
  const btn = g.status==="coming" ? ""
    : g.status==="live"
    ? `<a class="btn btn-play" href="${playUrl(g)}" rel="noopener">${PLAY_ICON}Get it on Google Play</a>`
    : `${g.status==="early" ? `<a class="btn btn-play" href="${playUrl(g)}" rel="noopener">${PLAY_ICON}Get it on Google Play</a>` : ""}<a class="btn btn-beta" href="${GROUP}" rel="noopener">${BETA_ICON}Become a beta tester</a>${g.review ? "" : `<a class="btn btn-beta" href="${testHref(g)}" rel="noopener">${PLAY_ICON}Install the beta</a>`}`;
  const betaNote = g.status==="live"||g.status==="coming" ? "" : g.review ? `<p class="beta-note">${esc(g.name)} is in review at Google Play. Tap <b>Become a beta tester</b> and join the SpaqiGames beta group with the Google account you use on the Play Store. It's free and covers all our beta games. The install link will be here once Google approves it.</p><p class="beta-note">Trouble joining? <a href="${betaHref(g)}">Email us</a> and we'll add you by hand.</p>` : `<ol class="beta-note"><li>Tap <b>Become a beta tester</b> and join the SpaqiGames beta group with the Google account you use on the Play Store. It's instant, free, and covers all our beta games.</li><li>Tap <b>Install the beta</b>, signed in with that same account, then <b>Become a tester</b> and install ${esc(g.name)} from Google Play. It can take a few minutes after you join before Google Play lets you in.</li></ol><p class="beta-note">Trouble joining? <a href="${betaHref(g)}">Email us</a> and we'll add you by hand.</p>`;
  const video = g.yt
    ? `<button class="vid" aria-label="Play the ${esc(g.name)} trailer" data-yt="${g.yt}"><img alt="${esc(g.name)} trailer" src="https://i.ytimg.com/vi/${g.yt}/maxresdefault.jpg" onerror="this.onerror=null;this.src='https://i.ytimg.com/vi/${g.yt}/hqdefault.jpg'"><span class="pl"></span></button>`
    : `<div class="novid">Trailer coming soon</div>`;
  const tut = g.tutorials;
  const tutorials = tut ? `<section class="tuts" id="tutorials">
<h2>${esc(tut.title)}</h2>
<p>${esc(tut.note)}${tut.list ? ` <a href="https://www.youtube.com/playlist?list=${tut.list}" rel="noopener">Watch them all as a YouTube playlist →</a>` : ""}</p>
<ol class="tut-grid">
${tut.eps.map(([id,t],i) => `<li><button class="vid" aria-label="Play episode ${i+1}: ${esc(t)}" data-yt="${id}"><img alt="" src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" loading="lazy"><span class="pl"></span></button><span class="tt"><b>${i+1}.</b> ${esc(t)}</span></li>`).join("\n")}
</ol>
</section>` : "";
  const LANG_GAMES = GAMES.filter(o => gameLangs(o).length >= LANGS.length);
  const GL = gameLangs(g);
  const langs = g.langs
    ? `<section class="langs"><h2>🌍 Plays in ${GL.length === 2 ? GL.map(l => l[1]).join(" and ") : GL.length + " languages"}</h2>
<p>${esc(g.name)} picks your phone's language by itself, or choose one in ${esc(g.langWhere || 'Settings')}. More languages are on the way.</p>
<ul class="lang-list">${GL.map(([c,en,own]) => `<li lang="${c}"${own!==en?` title="${esc(en)}"`:""}>${esc(own)}</li>`).join("")}</ul></section>`
    : `<p class="langs-soon">🌍 More languages are coming to ${esc(g.name)} soon. ${LANG_GAMES.map(o => `<a href="../${o.id}/">${esc(o.name)}</a>`).join(", ").replace(/, ([^,]*)$/, " and $1")} already play in ${LANGS.length} or more.</p>`;
  const others = GAMES.filter(o => o !== g).map(o => `<li><a href="../${o.id}/">${esc(o.name)}</a> – ${esc(o.genre[0].toLowerCase())}</li>`).join("");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(g.title)}</title>
<meta name="description" content="${esc(g.meta)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SpaqiGames">
<meta property="og:title" content="${esc(g.title)}">
<meta property="og:description" content="${esc(g.meta)}">
<meta property="og:image" content="${ogImage}">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../img/favicon.png">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>
<style>${CSS}</style>
</head>
<body>
<nav class="top"><a href="../">← All SpaqiGames</a></nav>
<main>
<div class="head"><img src="../img/${g.id}.png" alt="${esc(g.name)} icon" width="88" height="88"><div>
<h1>${esc(g.name)}</h1>
<p class="tagline">${esc(g.genre.join(" · "))} · Android</p>
<span class="tag ${g.status==="live"||g.status==="early"?"live":""}">${statusText[g.status]}</span>
</div></div>
<div class="acts">${btn}<a class="btn btn-yt" href="${YT_CHANNEL}?sub_confirmation=1" rel="noopener">${YT_ICON}${g.status==="live"?"More on YouTube":"Get notified on YouTube"}</a></div>
${betaNote}
${g.extra ? g.extra+"\n" : ""}${video}
<div class="shots${tall?" tall":""}">
${shots.map((f,i) => `<img src="../img/${g.id}/${f}" alt="${esc(g.name)} screenshot ${i+1}" width="${dims[i].w}" height="${dims[i].h}" loading="lazy">`).join("\n")}
</div>
<article>
${descHtml(txt)}
</article>
${langs}
${tutorials}
<section class="more">
<h2>More games from SpaqiGames</h2>
<ul>${others}</ul>
</section>
<footer>${(g.links||[]).map(([h,t]) => `<a href="${h}">${esc(t)}</a> · `).join("")}<a href="privacy.html">Privacy policy</a> · Contact: <a href="mailto:SpaqiGames@gmail.com">SpaqiGames@gmail.com</a> · <a href="${YT_CHANNEL}" rel="noopener">YouTube</a></footer>
</main>
<script>${VIDEO_JS}</script>
</body>
</html>
`;
}

function jpegSize(b) {
  let i = 2;
  while (i < b.length) {
    const m = b[i+1], len = b.readUInt16BE(i+2);
    if (m >= 0xC0 && m <= 0xC3) return {h: b.readUInt16BE(i+5), w: b.readUInt16BE(i+7)};
    i += 2 + len;
  }
  throw new Error("no JPEG size");
}

const today = new Date().toISOString().slice(0,10);
for (const g of GAMES) fs.writeFileSync(path.join(g.id, "index.html"), page(g));
const urls = [`${SITE}/`, `${SITE}/testers/`, ...GAMES.map(g => `${SITE}/${g.id}/`), ...buildSpellingLists({SITE, esc, CSS, today})];
fs.writeFileSync("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`);
console.log(`built ${GAMES.length} game pages + sitemap.xml`);

// Home page: keep the card badges (langs:N) and the "now play in X to Y languages" line in step with GAMES above.
{
  const { readFileSync: rd, writeFileSync: wr } = await import('node:fs');
  const home = new URL('../index.html', import.meta.url);
  let s = rd(home, 'utf8');
  const counts = [];
  for (const g of GAMES) {
    const n = gameLangs(g).length;
    if (n < 2) continue;
    const re = new RegExp(`(\\{id:"${g.id}",[^\\n]*?langs:)\\d+`);
    if (!re.test(s)) { if (n > 2) console.warn('home page: no langs count for', g.id); continue; }
    s = s.replace(re, `$1${n}`);
    if (n >= LANGS.length) counts.push(n);
  }
  s = s.replace(/now play in \d+ to \d+ languages/, `now play in ${Math.min(...counts)} to ${Math.max(...counts)} languages`);
  wr(home, s);
}
