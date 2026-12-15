// Reader-facing search topics, restricted to confirmed collections and buying guidance.
// These fragments are written into the HTML during generation, in both languages.
const esc=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;');
const copy=(tag,id,en,attrs='')=>`<${tag} data-copy-en="${esc(en)}" ${attrs}>${id}</${tag}>`;
const p=(id,en)=>copy('p',id,en);
const section=(id,title,titleEn,body)=>`<section id="${id}" class="info-section" data-search-content>${copy('h2',title,titleEn)}${body}</section>`;
const question=(q,qe,a,ae)=>`<details>${copy('summary',q,qe)}${p(a,ae)}</details>`;

export function updateSearchContent(doc,file){
  if(file==='index.html'){
    const updates=[
      ['#about [data-i18n="aboutTitle"],#about [data-search-copy="title"]','title','Pabrik kaos kaki.<br>Langsung untuk usaha Anda.','Sock manufacturer.<br>Direct to your business.'],
      ['#about [data-i18n="aboutDescription"],#about [data-search-copy="intro"]','intro','Feelsoft adalah produsen kaus kaki yang melayani pembelian grosir per lusin. Pilih kaos kaki polos, motif, pendek, jempol, atau anak untuk kebutuhan stok usaha Anda.','Feelsoft manufactures socks for wholesale orders by the dozen. Explore plain, patterned, short, split-toe and kids socks for your business.'],
      ['#about [data-i18n="aboutDescription2"],#about [data-search-copy="custom"]','custom','Untuk kaos kaki sekolah custom, diskusikan desain, ukuran, dan jumlah pesanan langsung dengan tim kami. Pengiriman tersedia ke seluruh Indonesia dan seluruh dunia.','For custom school socks, discuss the design, sizes and order quantity directly with our team. Shipping is available across Indonesia and worldwide.']
    ];
    for(const [selector,key,id,en] of updates){
      const el=doc.querySelector(selector);if(!el)continue;
      el.removeAttribute('data-i18n');el.dataset.searchCopy=key;el.dataset.copyEn=en;el.innerHTML=id;
    }
  }
  // Replacing our own fragments keeps repeated catalogue/SEO builds stable.
  doc.querySelectorAll('[data-search-content]').forEach(el=>el.remove());
  if(file==='about.html')doc.querySelector('.info-prose').insertAdjacentHTML('afterbegin',section(
    'kelembutan-feelsoft','Kenyamanan dalam setiap koleksi.','Comfort in every collection.',
    p('Feelsoft menghadirkan kaus kaki yang terasa lembut di kaki, untuk menemani keseharian dengan nyaman. Dari motif yang memberi karakter hingga model polos yang mudah dipadukan, kelembutan menjadi bagian dari pengalaman memakai koleksi kami. Temukan pilihan yang sesuai untuk pelanggan Anda melalui foto dan detail setiap produk.','Feelsoft socks bring a soft feel to everyday wear. From designs that add character to plain styles that are easy to pair, softness is part of the experience of wearing our collections. Explore the photos and product details to find the right choices for your customers.')
  )+section(
    'pabrik-kaos-kaki','Memesan langsung dari pabrik kaos kaki.','Ordering directly from a sock manufacturer.',
    p('Feelsoft melayani kebutuhan grosir kaos kaki langsung dari produsen. Katalog kami memuat pilihan model, foto produk, dan harga per lusin agar Anda dapat menyiapkan kebutuhan stok toko maupun pesanan sekolah custom.','Feelsoft supplies wholesale socks directly from the manufacturer. Our catalogue includes styles, product photos and prices per dozen to help you plan shop stock or custom school orders.')+
    p('Saat membandingkan pabrik atau konveksi kaos kaki, siapkan rincian model, bahan, ukuran, warna, serta jumlah pesanan. Di Feelsoft, minimum pesanan, ketersediaan, dan waktu persiapan dikonfirmasi langsung dengan tim kami. Mulai dari <a href="pricelist.html" data-local-link>daftar harga grosir kaos kaki</a> dan <a href="pemesanan-pengiriman.html" data-local-link>panduan pemesanan</a>.','When comparing sock manufacturers or production suppliers, prepare the style, materials, sizes, colours and order quantity. At Feelsoft, minimum quantities, availability and preparation time are confirmed directly with our team. Start with the <a href="pricelist.html" data-local-link>wholesale sock price list</a> and <a href="pemesanan-pengiriman.html" data-local-link>ordering guide</a>.')
  ));
  if(file==='panduan-kaus-kaki.html'){
    const reading=doc.querySelector('.info-reading');
    const lengthSection=[...reading.querySelectorAll('.info-section')].find(el=>el.querySelector('h2')?.textContent.startsWith('Pahami satuan lusin'));
    if(lengthSection)lengthSection.id='panjang';
    reading.insertAdjacentHTML('beforeend',section(
      'bahan-kaos-kaki','Bahan kaos kaki yang bagus: apa yang perlu ditanyakan?','Choosing sock materials: what should you ask?',
      p('Mulailah dari kebutuhan pemakai dan spesifikasi produk. Sebelum memesan grosir, tanyakan komposisi serat, ketebalan, kelenturan, serta petunjuk perawatan. Nama koleksi dan foto membantu memilih tampilan, tetapi belum menjelaskan seluruh spesifikasi bahannya.','Start with the wearer’s requirements and the product specifications. Before ordering wholesale, ask about fibre composition, thickness, stretch and care instructions. Collection names and photos help you choose a style but do not explain every material specification.')+
      p('Informasi komposisi bahan tiap koleksi Feelsoft perlu dikonfirmasi kepada tim kami. Bila membutuhkan katun atau campuran serat tertentu, sebutkan kebutuhan tersebut saat berkonsultasi agar kesesuaiannya dapat diperiksa.','The material composition of each Feelsoft collection needs confirmation with our team. If you require cotton or a particular fibre blend, mention it during your enquiry so suitability can be checked.')+
      `<ul class="info-list">${copy('li','Minta komposisi bahan dan ukuran untuk varian yang akan dipesan.','Ask for the material composition and sizes of the exact variant you intend to order.')}${copy('li','Tanyakan pilihan ketebalan, kelenturan, dan cara perawatan yang sesuai.','Ask about thickness, stretch and suitable care instructions.')}${copy('li','Diskusikan kebutuhan khusus sebelum menyepakati jumlah dan harga.','Discuss specific requirements before agreeing on quantity and price.')}</ul>`
    )+section(
      'ukuran-pemakai','Memilih kaos kaki pria atau wanita berdasarkan ukuran.','Choosing men’s or women’s socks by size.',
      p('Saat mencari kaos kaki pria atau kaos kaki wanita, gunakan ukuran kaki, panjang kaus kaki, dan model sebagai acuan. Nama Casual, Mesh, dan Mini membedakan model dalam katalog Feelsoft; ukuran yang tersedia untuk pemakai tertentu perlu dikonfirmasi sebelum memesan.','When looking for men’s or women’s socks, use foot size, sock length and style as your guide. Casual, Mesh and Mini identify different styles in the Feelsoft catalogue; the available size for a particular wearer needs confirmation before ordering.')+
      p('Untuk kaos kaki pendek, bandingkan <a href="mini.html" data-local-link>MK Mini polos</a> dengan <a href="mesh.html" data-local-link>MK Mesh polos</a>. Jika membutuhkan kaos kaki panjang, periksa informasi panjang produk dan cara pengukurannya. Pilihan panjang kaos kaki jempol tercantum pada <a href="#panjang" data-local-link>panduan ukuran S, M, dan L</a>.','For shorter socks, compare <a href="mini.html" data-local-link>plain MK Mini</a> with <a href="mesh.html" data-local-link>plain MK Mesh</a>. If you need longer socks, check the product length and how it is measured. Split-toe sock lengths are listed in the <a href="#panjang" data-local-link>S, M and L length guide</a>.')
    ));
  }
  if(file==='faq.html'){
    doc.querySelector('.info-faq').insertAdjacentHTML('afterbegin',section(
      'pilihan-grosir','Memilih kaos kaki untuk stok usaha','Choosing socks for your business',
      question('Bagaimana memilih kaos kaki murah untuk stok toko?','How do I compare affordable socks for shop stock?',
        'Bandingkan harga per lusin bersama model, ukuran, bahan, dan jumlah yang dibutuhkan. Hitung juga ongkos kirim serta ketentuan minimum pesanan yang dikonfirmasi oleh tim kami. Gunakan <a href="pricelist.html" data-local-link>daftar harga grosir Feelsoft</a> untuk membandingkan biaya produk sebelum meminta total penawaran.',
        'Compare prices per dozen alongside the style, sizes, materials and quantity you need. Also consider shipping charges and minimum order terms confirmed by our team. Use the <a href="pricelist.html" data-local-link>Feelsoft wholesale price list</a> to compare product costs before requesting a full quote.')+
      question('Bagaimana mengetahui bahan kaos kaki yang sesuai?','How do I check which sock material suits my needs?',
        'Sampaikan kebutuhan pemakai, lalu tanyakan komposisi bahan, ketebalan, ukuran, dan petunjuk perawatan untuk produk pilihan. Baca <a href="panduan-kaus-kaki.html#bahan-kaos-kaki" data-local-link>panduan memilih bahan kaos kaki</a> untuk menyiapkan pertanyaan sebelum memesan.',
        'Share the wearer’s requirements, then ask about material composition, thickness, sizes and care instructions for your chosen product. Read the <a href="panduan-kaus-kaki.html#bahan-kaos-kaki" data-local-link>sock material guide</a> to prepare your questions before ordering.')+
      question('Apa yang perlu disiapkan untuk kaos kaki sekolah custom?','What should I prepare for custom school socks?',
        'Siapkan desain atau referensi logo, kombinasi warna, ukuran, jumlah lusin, dan tanggal kebutuhan. Untuk kaos kaki sekolah putih atau hitam putih, sertakan contoh tampilan yang diinginkan. Tim kami akan memeriksa spesifikasi dan memberikan penawaran melalui <a href="sekolah.html" data-local-link>halaman kaos kaki sekolah</a>.',
        'Prepare a design or logo reference, colour combination, sizes, number of dozens and required date. For white or black-and-white school socks, include an example of the intended appearance. Our team will check the specifications and provide a quote through the <a href="sekolah.html" data-local-link>school socks page</a>.')
    ));
    doc.querySelector('.info-toc').insertAdjacentHTML('afterbegin',copy('a','Memilih stok grosir','Choosing wholesale stock','href="#pilihan-grosir" data-local-link data-search-content class="text-link"'));
  }
}
