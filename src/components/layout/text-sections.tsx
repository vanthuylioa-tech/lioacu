/** Các mục chữ (tiêu đề + đoạn) của trang chính sách, giới thiệu */
export function TextSections({ sections }: { sections: { heading: string; body: string[] }[] }) {
  return (
    <article className="flex flex-col gap-7 rounded-[24px] border border-line bg-white p-5 shadow-card lg:p-10">
      {sections.map((s) => (
        <section key={s.heading} className="flex flex-col gap-2 border-l-[3px] border-action pl-4 lg:pl-6">
          <h2 className="text-lg font-extrabold lg:text-xl">{s.heading}</h2>
          {s.body.map((text) => (
            <p key={text} className="max-w-[860px] text-[15px] leading-[26px] text-body">
              {text}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
