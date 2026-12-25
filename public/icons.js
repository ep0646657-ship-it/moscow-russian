const paths = {
 medical:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 pin:'M14 3l7 7-3 1-4 4-1 5-9-9 5-1 4-4zM8 16l-6 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15',
 star:'m12 2 3.2 6.4 7 1-5.1 5 .9 7-6-3.3-6 3.3.9-7-5.1-5 7-1z',
 user:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0Z',
 review:'M3 4v6h6M3.3 10a9 9 0 1 1 1 7M12 7v6l4 2',
 phones:'M3 16v-4a9 9 0 0 1 18 0v4M3 14q0-2 2-2h1q2 0 2 2v5q0 2-2 2H5q-2 0-2-2zM21 14q0-2-2-2h-1q-2 0-2 2v5q0 2 2 2h1q2 0 2-2z',
 number:'M3 7l2-2v8m5-6a2.5 2.5 0 1 1 4 2l-4 4h5M3 18h18M18 5h3l-2 3a2.5 2.5 0 1 1-1 5',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0zm-2 5.5 5 5',
 share:'M12 15V2m-4 4 4-4 4 4M6 9H4v12h16V9h-2',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 back:'M20 12H4m6-6-6 6 6 6',
 right:'m9 6 6 6-6 6',
 download:'M12 2v13m-5-5 5 5 5-5M4 15v6h16v-6',
 sound:'M3 9h4l5-4v14l-5-4H3z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
 chat:'M21 14a4 4 0 0 1-4 4H9l-5 3V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4ZM8 9h9m-9 4h6',
 cart:'M2 4h3l3 12h11l3-9H6m5 13a1 1 0 1 1-2 0 1 1 0 1 1 2 0m8 0a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 bag:'M4 7h16l1 14H3L4 7zm5 3V6a3 3 0 0 1 6 0v4',
 fork:'M3 3v6a4 4 0 0 0 8 0V3M7 3v18M20 21V3q-5 3-5 11h5',
 train:'M5 18V6q0-3 3-3h8q3 0 3 3v12H5zm0-6h14M5 7h14m-7 0v5m-4 3h1m6 0h1m-8 3-3 3m11-3 3 3',
 card:'M2 5h20v14H2zm0 5h20M6 15h4',
 apple:'M12 8C1 2 2 17 7 21q2 1 5-1 3 2 5 1C22 17 23 2 12 8Zm0 0Q12 4 9 2m4 3q1-4 6-3-1 4-6 3',
 bowl:'M2 12q1 8 10 8t10-8Zm6 9h8M8 3Q6 5 8 7m5-4q-2 2 0 4m5-4q-2 2 0 4',
 shop:'M3 9l2-6h14l2 6q0 5-6 2-3 3-6 0-6 3-6-2zm2 3v9h14v-9M10 21v-6h4v6',
 taxi:'M3 18v-6l3-7h12l3 7v6H3zm0-6h18M6 15h2m8 0h2M6 18v3m12-3v3M10 2h4',
 bed:'M3 20V5m0 12h18v3m0-3v-6H3m3 0V7h5v4',
 walk:'M16 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM4 13l3-4 5-1-2 6 5 3 1 5M12 8l4 4h4m-10 2-5 7',
 doc:'M5 2h10l4 4v16H5zm9 0v5h5M9 12h6m-6 5h6',
 fire:'M12 2q9 7 8 13a8 8 0 1 1-16-2l3-6 2 4q4-3 3-9Z'
}
const topicIcons=['chat','cart','bag','fork','train','card','apple','number','bowl','shop','taxi','bed','walk','doc',
 'user','bag','bowl','train','shop','book','medical','medical','clock']
function icon(name) {
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>'
}
