/* Portada y página de cantones: la provincia de Loja como mapa que se toca, en su propia franja debajo de los accesos.
   Cada pieza es un cantón con su foto publicada en Visita Loja.
   Límites de los cantones: ec-atlas 0.0.7 (licencia MIT), simplificados para la pantalla. */
(() => {
  'use strict';
  // En /cantones el mapa es lo principal de la página: título propio, foto grande y los lugares de cada cantón.
  const page = document.getElementById('provinceMap'), slot = page || document.getElementById('vlPaidHome');
  if (!slot || document.getElementById('homeMap')) return;
  // [cantón, nombre, frase, frase en inglés, silueta]
  const cantons = [
    ['loja', 'Loja', 'Música, historia y buena mesa en el sur del Ecuador.', 'Music, history and good food in southern Ecuador.', 'M834 278L833 265L828 261L817 262L811 252L800 251L800 252L792 266L770 284L778 303L775 330L763 332L755 343L746 347L729 339L715 338L709 330L702 333L697 329L676 336L698 362L733 375L743 394L737 404L746 404L751 398L762 404L783 425L780 400L806 397L810 404L815 399L821 407L820 416L832 415L840 437L837 448L828 457L854 474L876 473L880 476L887 495L898 506L907 526L904 550L908 561L907 568L899 577L892 578L885 587L875 586L865 596L855 598L846 610L835 616L833 643L823 655L832 678L830 681L831 685L835 689L830 700L833 710L838 713L830 729L837 736L840 735L845 750L840 769L847 805L841 810L850 816L846 819L845 839L841 845L835 845L841 846L865 823L873 822L881 832L890 829L907 835L910 844L918 848L931 823L937 829L942 823L948 823L955 807L964 801L966 793L984 786L989 772L986 760L991 744L986 727L990 721L982 702L988 694L991 684L986 673L991 672L993 666L992 653L992 646L996 631L993 624L991 614L972 597L960 597L954 592L955 574L952 564L953 549L959 529L968 522L970 507L964 494L966 463L960 455L968 445L966 436L959 432L965 421L966 411L976 401L975 394L964 377L968 371L965 353L953 348L953 341L943 335L942 329L940 312L932 304L928 284L923 273L912 271L912 264L901 251L891 254L887 247L875 250L868 259L861 255L848 265L840 281Z'],
    ['saraguro', 'Saraguro', 'Un pueblo kichwa que comparte su historia, su mesa y sus fiestas.', 'A Kichwa people who share their history, their table and their celebrations.', 'M971 188L968 171L973 151L970 142L958 131L953 101L942 99L937 78L919 85L909 95L893 100L884 104L870 105L869 105L860 98L849 63L853 56L846 46L851 27L849 19L832 13L830 9L818 6L807 10L798 13L760 10L744 0L737 0L737 10L731 22L727 48L737 72L757 71L764 82L760 96L750 101L738 120L722 133L728 141L722 150L723 156L724 181L711 202L718 221L729 209L746 197L746 192L758 179L765 181L770 199L787 203L801 221L805 237L800 251L811 252L817 262L828 261L833 265L834 278L840 281L848 265L861 255L868 259L875 250L887 247L891 254L901 251L912 264L912 271L923 273L928 284L939 275L952 277L955 267L957 257L954 249L958 238L968 239L991 228L991 221L1000 212L995 215L983 195L974 195Z'],
    ['catamayo', 'Catamayo', 'Sol, cecina y ríos en el valle cálido de Loja.', 'Sunshine, cecina and rivers in Loja’s warm valley.', 'M654 334L658 340L649 364L654 367L668 397L678 411L675 418L685 429L681 454L693 479L699 485L695 498L700 503L726 503L738 497L749 483L763 483L774 489L779 485L781 489L788 502L794 520L812 533L814 540L811 544L821 553L828 570L830 577L822 584L821 591L828 596L835 616L846 610L855 598L865 596L875 586L885 587L892 578L899 577L907 568L908 561L904 550L907 526L898 506L887 495L880 476L876 473L854 474L828 457L837 448L840 437L832 415L820 416L821 407L815 399L810 404L806 397L780 400L783 425L762 404L751 398L746 404L737 404L743 394L733 375L698 362L676 336L667 340Z'],
    ['gonzanama', 'Gonzanamá', 'Manos que tejen al pie del cerro Colambo.', 'Hands that weave at the foot of Mount Colambo.', 'M781 489L779 485L774 489L763 483L749 483L738 497L726 503L700 503L692 514L686 534L680 538L675 538L666 555L657 555L656 564L649 567L650 575L642 580L637 596L632 607L644 619L649 631L651 657L664 660L675 654L691 668L693 682L703 688L716 719L737 713L729 697L730 683L736 668L764 673L779 659L785 659L788 668L798 675L800 686L821 688L830 681L832 678L823 655L833 643L835 616L828 596L821 591L822 584L830 577L828 570L821 553L811 544L814 540L812 533L794 520L788 502Z'],
    ['quilanga', 'Quilanga', 'Corazón cafetalero de calles tranquilas.', 'A coffee heartland with quiet streets.', 'M830 729L838 713L833 710L830 700L835 689L831 685L830 681L821 688L800 686L798 675L788 668L785 659L779 659L764 673L736 668L730 683L729 697L737 713L755 717L755 728L752 730L757 738L761 754L757 765L752 766L752 773L765 767L777 770L784 779L801 774L804 780L816 786L815 804L832 802L835 807L841 810L847 805L840 769L845 750L840 735L837 736Z'],
    ['espindola', 'Espíndola', 'Lagunas de altura en el extremo sur de la provincia.', 'Highland lagoons at the southern edge of the province.', 'M716 798L721 824L722 828L705 840L700 852L717 860L724 893L713 899L719 933L731 942L736 952L740 985L760 1014L767 1010L772 998L781 997L785 979L784 972L799 951L810 947L815 931L829 917L833 896L829 886L827 877L833 863L835 847L835 845L841 845L845 839L846 819L850 816L841 810L835 807L832 802L815 804L816 786L804 780L801 774L784 779L777 770L765 767L752 773L744 776L739 781L718 792Z'],
    ['calvas', 'Calvas', 'Cariamanga, a los pies del cerro Ahuaca.', 'Cariamanga, at the foot of Mount Ahuaca.', 'M542 703L539 714L532 720L539 726L538 736L551 767L576 783L581 803L598 793L613 796L639 814L638 817L643 818L652 833L651 839L673 851L677 859L694 860L700 852L705 840L722 828L721 824L716 798L718 792L739 781L744 776L752 773L752 766L757 765L761 754L757 738L752 730L755 728L755 717L737 713L716 719L703 688L693 682L691 668L675 654L664 660L651 657L649 631L644 619L632 607L616 610L598 606L576 607L548 590L546 628L541 635L532 638L527 648L530 653L536 656L534 665L526 674L522 673L513 680Z'],
    ['sozoranga', 'Sozoranga', 'Balcones, café premiado y bosque de neblina.', 'Balconies, award-winning coffee and cloud forest.', 'M460 694L465 697L461 702L468 729L492 732L489 739L497 745L500 751L495 754L499 757L503 771L514 788L522 792L518 799L527 812L529 829L551 818L559 821L581 803L576 783L551 767L538 736L539 726L532 720L539 714L542 703L513 680L522 673L526 674L534 665L536 656L530 653L527 648L532 638L541 635L546 628L548 590L523 584L503 575L502 570L486 567L476 578L468 578L461 588L457 595L452 591L448 594L447 602L450 606L433 628L445 635L453 647L452 662Z'],
    ['macara', 'Macará', 'Arrozales, bosque seco y puente con el Perú.', 'Rice fields, dry forest and a bridge to Peru.', 'M503 771L499 757L495 754L500 751L497 745L489 739L492 732L468 729L461 702L465 697L460 694L452 662L453 647L445 635L433 628L400 636L381 634L377 647L369 650L355 644L335 649L325 647L309 655L303 655L300 663L293 669L274 674L270 679L258 677L256 673L252 671L248 673L248 687L252 687L252 694L272 695L273 691L306 705L310 717L320 723L325 732L340 738L343 746L358 755L366 754L379 766L385 763L390 766L401 764L408 759L418 765L448 784L455 794L458 808L485 834L495 833L498 836L529 829L527 812L518 799L522 792L514 788Z'],
    ['zapotillo', 'Zapotillo', 'Donde el bosque seco se viste de amarillo.', 'Where the dry forest turns yellow.', 'M16 564L15 574L21 570L27 574L27 631L37 622L48 627L52 634L58 628L52 635L56 638L71 627L74 630L85 623L94 638L105 631L113 636L125 624L129 625L127 628L85 675L85 683L53 709L43 723L37 741L24 756L28 771L24 774L26 800L35 809L57 817L71 831L75 824L89 826L112 816L117 808L125 807L139 796L137 788L144 776L152 772L161 777L171 769L173 762L180 759L183 749L189 754L192 750L189 746L194 744L192 736L207 734L208 729L201 726L204 723L216 722L216 709L227 689L231 691L230 697L237 700L248 687L248 673L252 671L256 673L263 673L268 661L274 658L266 648L249 652L225 651L214 671L207 671L208 668L200 664L202 656L191 653L184 645L177 653L182 635L200 619L205 620L215 609L220 611L222 603L215 599L215 587L208 575L206 562L201 559L207 557L198 533L182 527L177 524L170 529L155 523L148 508L142 511L137 493L125 490L117 489L106 476L95 477L86 468L80 474L70 474L63 468L53 475L43 478L40 474L29 479L28 493L23 493L26 504L13 506L11 517L4 520L10 533L8 540L0 540L7 555Z'],
    ['pindal', 'Pindal', 'La capital maicera, entre cascadas y piscinas naturales.', 'The corn capital, among waterfalls and natural pools.', 'M296 550L296 541L308 539L311 529L324 534L336 533L342 519L339 512L333 511L306 513L295 521L278 531L277 528L284 520L281 512L270 511L257 501L232 511L226 516L214 514L189 522L182 527L198 533L207 557L201 559L206 562L208 575L215 587L215 599L222 603L233 599L229 592L233 592L245 586L261 606L267 606L284 587L283 580L299 567L291 557L296 555Z'],
    ['puyango', 'Puyango', 'Un bosque de piedra con millones de años.', 'A forest of stone, millions of years old.', 'M257 501L270 511L281 512L284 520L277 528L278 531L295 521L306 513L333 511L339 512L342 519L350 534L371 523L368 510L370 501L389 497L406 510L434 504L442 502L436 483L425 479L419 470L413 442L415 427L411 422L403 426L398 420L390 416L391 408L381 400L377 402L359 392L351 378L344 380L341 386L322 390L314 392L305 396L258 401L258 406L248 419L236 419L233 424L216 430L215 436L195 450L190 446L177 450L176 459L167 467L161 481L137 493L142 511L148 508L155 523L170 529L177 524L182 527L189 522L214 514L226 516L232 511Z'],
    ['celica', 'Celica', 'La Celestial: miradores, cerros y piedras con historia.', '“The Celestial One”: viewpoints, hills and stones with history.', 'M267 606L261 606L245 586L233 592L229 592L233 599L222 603L220 611L215 609L205 620L200 619L182 635L177 653L184 645L191 653L202 656L200 664L208 668L207 671L214 671L225 651L249 652L266 648L274 658L268 661L263 673L256 673L258 677L270 679L274 674L293 669L300 663L303 655L309 655L325 647L335 649L355 644L369 650L377 647L381 634L400 636L433 628L450 606L447 602L448 594L452 591L457 595L461 588L440 582L425 569L408 534L384 534L378 522L371 523L350 534L342 519L336 533L324 534L311 529L308 539L296 541L296 550L296 555L291 557L299 567L283 580L284 587Z'],
    ['paltas', 'Paltas', 'Catacocha, balcón de piedra y memoria del pueblo Palta.', 'Catacocha, a stone balcony and the memory of the Palta people.', 'M577 433L560 445L556 423L550 422L549 413L540 409L537 420L524 424L511 424L496 382L485 374L492 368L487 363L478 367L471 364L455 355L441 353L439 356L424 358L400 356L391 361L382 358L360 368L351 378L359 392L377 402L381 400L391 408L390 416L398 420L403 426L411 422L415 427L413 442L419 470L425 479L436 483L442 502L434 504L406 510L389 497L370 501L368 510L371 523L378 522L384 534L408 534L425 569L440 582L461 588L468 578L476 578L486 567L502 570L503 575L523 584L548 590L576 607L598 606L616 610L632 607L637 596L642 580L650 575L649 567L656 564L657 555L666 555L675 538L680 538L686 534L692 514L700 503L695 498L699 485L693 479L673 466L671 461L667 459L655 465L625 454L609 461L606 463L595 452L595 446L591 441L585 441L581 433Z'],
    ['olmedo', 'Olmedo', 'Pequeño en tamaño, grande en café.', 'Small in size, big on coffee.', 'M668 397L643 411L639 419L621 411L611 415L598 414L590 407L589 421L581 433L585 441L591 441L595 446L595 452L606 463L609 461L625 454L655 465L667 459L671 461L673 466L693 479L681 454L685 429L675 418L678 411Z'],
    ['chaguarpamba', 'Chaguarpamba', 'Aroma a café entre la Sierra y la Costa.', 'The aroma of coffee between the highlands and the coast.', 'M550 360L547 360L510 364L502 370L492 368L485 374L496 382L511 424L524 424L537 420L540 409L549 413L550 422L556 423L560 445L577 433L581 433L589 421L590 407L598 414L611 415L621 411L639 419L643 411L668 397L654 367L649 364L658 340L654 334L630 302L624 302L604 315L595 319L593 316L578 325L576 335L561 354Z']
  ];
  const NO_PHOTO = ['espindola'], AUTHORS = { loja: 'Martín Vasco (CC BY-SA 4.0)', catamayo: 'Geovanny Muñoz' };
  // Loja es la capital: siempre resaltada y con sus lugares a un toque.
  const CAPITAL = [['catedral-de-loja', 'Catedral', 'Cathedral'], ['parque-recreacional-jipiro', 'Jipiro', 'Jipiro'], ['puerta-de-la-ciudad', 'Puerta de la Ciudad', 'City Gate'], ['vilcabamba', 'Vilcabamba', 'Vilcabamba']];
  // Nombres de los cantones: [x, y]; los más pequeños llevan el nombre afuera con una línea hasta su pieza.
  const LABELS = { saraguro: [815, 142], paltas: [505, 482], zapotillo: [122, 592], puyango: [318, 436], calvas: [618, 762], espindola: [742, 912], gonzanama: [674, 604], celica: [345, 602], catamayo: [745, 402], chaguarpamba: [330, 215, 566, 372], olmedo: [560, 150, 640, 425], pindal: [80, 400, 238, 540], macara: [215, 850, 395, 740], sozoranga: [350, 935, 506, 745], quilanga: [560, 1000, 752, 725] };
  const photo = (id, width) => `/assets/photos/cantones/${id}-${width}.webp`;
  const en = () => document.documentElement.lang === 'en', say = (es, english) => en() ? english : es;
  const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const box = d => { const n = d.match(/\d+/g).map(Number), x = n.filter((_, i) => i % 2 === 0), y = n.filter((_, i) => i % 2), a = Math.min(...x), b = Math.min(...y); return [a, b, Math.max(...x) - a, Math.max(...y) - b]; };
  const host = page || document.createElement('div');
  if (page) host.classList.add('page'); else host.id = 'homeMap';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>
    :host{display:block!important;min-width:0;max-width:100%;padding:36px 0 30px!important;margin:var(--join,0px) 0 8px!important;background:#f8f4ec!important;box-shadow:0 0 0 100vmax #f8f4ec!important;clip-path:inset(0 -100vmax)!important;color:#123b66!important;font-family:Inter,system-ui,sans-serif;text-align:left}
    *{box-sizing:border-box}
    .head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px}
    h2{margin:0;font-size:clamp(22px,2.2vw,28px);line-height:1.15;font-weight:800;letter-spacing:-.03em;text-wrap:balance}
    h2::before{content:"";display:block;width:32px;height:3px;margin:0 0 12px;border-radius:3px;background:#d9962e}
    .all{flex:none;display:inline-flex;align-items:center;min-height:44px;margin-bottom:-9px;color:#075bb2;font-weight:700;font-size:15px;text-decoration:none}.all:hover{text-decoration:underline;text-underline-offset:4px}
    .hint{margin:8px 0 10px;font-size:17px;line-height:1.4;color:#465f77}
    .map{display:block;width:calc(100% + 20px);margin:0 -10px 18px;overflow:visible;filter:drop-shadow(0 8px 10px #123b6629);-webkit-tap-highlight-color:transparent}
    .piece{cursor:pointer;transform-box:fill-box;transform-origin:center;transition:transform .28s cubic-bezier(.2,.8,.3,1)}
    .piece .base{fill:#c79a45}.piece.plain .edge{fill:none}.piece .edge{pointer-events:all;fill:#f8f4ec47;stroke:#fffdf8;stroke-width:7;stroke-linejoin:round;transition:fill .2s}
    .piece:hover .edge{fill:#f8f4ec00}
    .piece.on{transform:scale(1.09)}.piece.on .edge{fill:none;stroke:#075bb2;stroke-width:11}
    .piece.capital{transform:scale(1.08);filter:drop-shadow(0 6px 12px #123b6673)}.piece.capital.on{transform:scale(1.13)}.piece.capital .edge,.piece.capital.on .edge{fill:none;stroke:#d9962e;stroke-width:13}
    .names .out{fill:#123b66;stroke:#f8f4ec}.names path{stroke:#123b66;stroke-width:4;fill:none}.names circle{fill:#123b66;stroke:#fff;stroke-width:4}
    .names .big{font-size:60px;font-weight:800;stroke-width:11px}.names .star{font-size:33px;fill:#ffcf85}
    .names{pointer-events:none}.names text{font:800 41px Inter,system-ui,sans-serif;fill:#fff;text-anchor:middle;paint-order:stroke;stroke:#062b50cc;stroke-width:9px;stroke-linejoin:round}
    .card{display:flex;align-items:stretch;margin:0 0 14px;border:1px solid #e6dccb;border-radius:18px;background:#fff;overflow:hidden}
    .open{flex:1;min-width:0;display:flex;color:inherit;text-decoration:none}
    .pic{flex:none;width:96px;height:0;min-height:100%;background:#c79a45;object-fit:cover;display:block}
    .text{min-width:0;padding:12px 4px 12px 12px}
    b{display:block;font-size:20px;line-height:1.2;font-weight:800;letter-spacing:-.02em}
    .text span{display:block;min-height:61px;margin:4px 0 6px;font-size:15px;line-height:1.35;color:#465f77}
    .text em{font-style:normal;font-size:15px;font-weight:700;color:#075bb2}.open:hover em{text-decoration:underline;text-underline-offset:4px}
    small{display:block;letter-spacing:-.01em;min-height:16px;line-height:16px;margin-top:4px;font-size:12px;color:#465f77}
    .move{flex:none;display:grid;width:48px;border-left:1px solid #e6dccb}
    .move button{display:grid;place-items:center;min-height:44px;padding:0;border:0;background:#fff;color:#075bb2;cursor:pointer}
    .move button+button{border-top:1px solid #e6dccb}.move button:hover{background:#e8f2fc}
    .tag{font-style:normal;display:inline-block;margin-left:8px;padding:4px 8px;letter-spacing:0;vertical-align:3px;border-radius:7px;background:#f6ecd9;color:#7a4d0c;font-size:12px;line-height:1.3;font-weight:700}
    .row{display:flex;gap:8px;margin:0 -16px 14px;padding:0 16px;overflow-x:auto;scrollbar-width:none}.row::-webkit-scrollbar{display:none}
    .row a,.row button{flex:none;display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:0;border-radius:12px;background:#e8f2fc;color:#075bb2;font:700 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none;cursor:pointer}
    .row a:hover,.row button:hover{background:#d3e6fa}.row [hidden]{display:none}
    :focus-visible{outline:3px solid #ffad42;outline-offset:-3px}
    @media(min-width:768px){
      :host{padding:56px 0!important;margin-bottom:12px!important}
      .wrap{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr);grid-template-rows:1fr auto auto auto auto auto 1fr;column-gap:40px}
      .head{display:contents}h2{grid-area:2/1;font-size:clamp(28px,3.4vw,44px)}.all{grid-area:6/1;justify-self:start;margin:0;font-size:16px}
      .hint{grid-area:3/1;margin:10px 0 22px;font-size:18px}.card{grid-area:4/1}.row{grid-area:5/1;margin:0;padding:0;flex-wrap:wrap;min-height:52px;align-content:flex-start}
      .map{grid-area:1/2/8/3;width:100%;max-height:min(84svh,740px);margin:0 auto}}
    @media(min-width:1101px){.pic{width:140px}.text span{min-height:41px}}
    @media(min-width:1101px){.names text{font-size:33px;stroke-width:7px}.names .big{font-size:50px}.names .star{font-size:26px}}
    :host(.page){padding:0 0 28px!important;margin:0!important}:host(.page) .all{display:none}:host(.page) .pic{width:120px}
    ::slotted([slot=title]){margin:0;font-size:clamp(28px,3.6vw,46px);line-height:1.08;font-weight:800;letter-spacing:-.035em;text-wrap:balance}::slotted([slot=hint]){margin:8px 0 10px;font-size:17px;line-height:1.4;color:#465f77}
    @media(min-width:768px){
      :host(.page){padding:12px 0 40px!important}::slotted([slot=title]){grid-area:2/1}::slotted([slot=hint]){grid-area:3/1;margin:12px 0 20px;font-size:18px}
      :host(.page) .card,:host(.page) .open{display:block;position:relative}:host(.page) .pic{width:100%;height:auto;min-height:0;aspect-ratio:3/2;max-height:36svh}
      :host(.page) .text{padding:16px}:host(.page) b{font-size:24px}:host(.page) .text span{min-height:0;font-size:16px}
      :host(.page) .move{position:absolute;right:12px;top:12px;display:flex;gap:8px;width:auto;border:0}:host(.page) .move button{width:44px;border:0;border-radius:50%;box-shadow:0 2px 8px #123b664d}}
    @media(prefers-reduced-motion:no-preference){.wait .piece,.wait .names{opacity:0}.go .piece{animation:in .5s backwards cubic-bezier(.2,.8,.3,1)}.go .names{animation:fade .4s 1s backwards}@keyframes in{from{opacity:0;transform:translateY(-34px) scale(.8)}}@keyframes fade{from{opacity:0}}}
    @media(prefers-reduced-motion:reduce){.piece{transition:none}}
  </style><div class="wrap"><div class="head"><slot name="title"><h2></h2></slot><a class="all"></a></div><slot name="hint"><p class="hint"></p></slot><svg class="map" viewBox="-6 -6 1012 1026" aria-hidden="true"><defs></defs><g class="pieces"></g><g class="names"></g></svg><div class="card"><a class="open"><img class="pic" alt="" loading="lazy" decoding="async"><div class="text" aria-live="polite"><b></b><span></span><em></em><small></small></div></a><div class="move"><button class="prev" type="button">${icon('M15 5l-7 7 7 7')}</button><button class="next" type="button">${icon('M9 5l7 7-7 7')}</button></div></div><div class="row"><button class="home" type="button" hidden></button></div></div>`;
  const $ = selector => root.querySelector(selector), pieces = $('.pieces');
  let current = 0, places = {};
  $('defs').innerHTML = cantons.map(([id, , , , d]) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`).join('');
  pieces.innerHTML = cantons.map(([id, , , , d], i) => {
    const [x, y, w, h] = box(d);
    return `<g class="piece${i ? '' : ' capital'}${NO_PHOTO.includes(id) ? ' plain' : ''}" data-i="${i}" style="animation-delay:${i ? i * 45 : 850}ms"><path class="base" d="${d}"/>${NO_PHOTO.includes(id) ? '' : `<image data-src="${photo(id, 320)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${id})"/>`}<path class="edge" d="${d}"/></g>`;
  }).join('');
  const capital = pieces.firstElementChild;
  pieces.append(capital);
  $('.names').innerHTML = cantons.filter(([id]) => LABELS[id]).map(([id, name]) => { const [x, y, toX, toY] = LABELS[id]; return (toX ? `<path d="M${x + (toX - x) * .16} ${y + (toY > y ? 14 : -34)}L${toX} ${toY}"/><circle cx="${toX}" cy="${toY}" r="8"/>` : '') + `<text class="${toX ? 'out' : ''}" x="${x}" y="${y}">${name}</text>`; }).join('') + '<text class="big" x="894" y="608">Loja</text><text class="star" x="894" y="650">★ Capital</text>';
  function show(index) {
    current = (index + cantons.length) % cantons.length;
    const [id, name, tagline, taglineEn] = cantons[current], pic = $('.pic');
    root.querySelectorAll('.piece').forEach(piece => piece.classList.toggle('on', Number(piece.dataset.i) === current));
    host.setAttribute('aria-label', say('Mapa de los cantones de Loja', 'Map of the cantons of Loja'));
    $('.open').href = '/canton/' + id;
    if (NO_PHOTO.includes(id)) pic.removeAttribute('src'); else pic.src = photo(id, page ? 720 : 320);
    $('b').innerHTML = current ? name : name + '<i class="tag"></i>';
    if (!current) $('.tag').textContent = '★ Capital';
    root.querySelectorAll('.row a').forEach(link => link.remove());
    (current ? places[id] || [] : CAPITAL).forEach(([slug, es, english]) => { const link = document.createElement('a'); link.href = '/parada/' + encodeURIComponent(slug); link.textContent = say(es, english || es); $('.row').append(link); });
    $('.row').scrollLeft = 0;
    $('.home').hidden = current === 0;
    $('.home').textContent = say('★ Volver a Loja, la capital', '★ Back to Loja, the capital');
    $('.text span').textContent = say(tagline, taglineEn);
    $('.text em').textContent = say('Conocer el cantón', 'Explore this canton');
    $('small').textContent = AUTHORS[id] ? say('Foto: ', 'Photo: ') + AUTHORS[id] : '';
    if (page) { page.querySelector('[slot=title]').textContent = say('Toca un cantón y descubre Loja.', 'Tap a canton and discover Loja.'); page.querySelector('[slot=hint]').textContent = say('Son 16, y cada uno tiene sus lugares, su mesa y su historia.', 'There are 16, each with its own places, food and history.'); }
    $('h2').textContent = say('Toca la provincia', 'Tap the province');
    $('.all').textContent = say('Ver los 16 cantones', 'See all 16 cantons');
    $('.all').href = '/cantones';
    $('.hint').textContent = say('Cada pieza es un cantón con su propia historia.', 'Each piece is a canton with its own story.');
    $('.prev').setAttribute('aria-label', say('Cantón anterior', 'Previous canton'));
    $('.next').setAttribute('aria-label', say('Cantón siguiente', 'Next canton'));
  }
  // La capital queda siempre por encima; solo el cantón elegido puede taparla.
  const pick = index => { show(index); map.classList.remove('wait'); pieces.querySelectorAll('.piece').forEach(item => { item.style.animation = 'none'; }); pieces.append(capital, pieces.querySelector(`[data-i="${current}"]`)); };
  pieces.addEventListener('click', event => { const piece = event.target.closest('.piece'); if (piece) pick(Number(piece.dataset.i)); });
  $('.home').addEventListener('click', () => { pick(0); $('.open').focus({ preventScroll: true }); });
  const step = by => pick(current + by);
  $('.prev').addEventListener('click', () => step(-1));
  $('.next').addEventListener('click', () => step(1));
  // Las fotos y la animación esperan a que el mapa esté por aparecer en pantalla.
  const photos = () => root.querySelectorAll('image[data-src]').forEach(image => { image.setAttribute('href', image.dataset.src); image.removeAttribute('data-src'); });
  const map = $('.map'), near = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { near.disconnect(); photos(); $('.pic').loading = 'eager'; } }, { rootMargin: '500px' });
  const seen = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { seen.disconnect(); map.classList.replace('wait', 'go'); } }, { threshold: .3 });
  map.classList.add('wait');
  near.observe(host);
  seen.observe(map);
  new MutationObserver(() => show(current)).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  show(0);
  host.setAttribute('role', 'region');
  if (page) {
    window.VisitaLojaCantonMap = { phrase(id) { const item = cantons.find(canton => canton[0] === id); return item ? say(item[2], item[3]) : ''; }, places(list) { places = list; show(current); }, pick(id) { const index = cantons.findIndex(item => item[0] === id); if (index >= 0 && index !== current) pick(index); } };
    return;
  }
  slot.before(host);
  // Se une a la portada sin dejar una franja blanca en medio.
  const join = () => { host.style.removeProperty('--join'); const hero = document.getElementById('inicio'), gap = hero ? host.getBoundingClientRect().top - hero.getBoundingClientRect().bottom : 0; if (gap > 0 && gap < 120) host.style.setProperty('--join', `-${gap}px`); };
  addEventListener('load', join);
  addEventListener('resize', join);
  join();
})();
