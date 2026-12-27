// Only the official chapter path is accepted. No arbitrary URLs or redirects.
module.exports = async function chapter(req,res){
  const code=req.query.code;
  if(req.method!=='GET'||typeof code!=='string'||!/^[a-z0-9]{4,16}$/i.test(code)){
    return res.status(400).end();
  }
  try{
    const source=await fetch('https://ncert.nic.in/textbook/pdf/'+code+'.pdf',{
      redirect:'error',signal:AbortSignal.timeout(18000)
    });
    if(!source.ok||!source.body)return res.status(502).end();
    const chunks=[];
    let size=0;
    for await(const chunk of source.body){
      size+=chunk.byteLength;
      if(size>4000000)return res.status(413).end();
      chunks.push(chunk);
    }
    const data=Buffer.concat(chunks);
    if(data.subarray(0,5).toString()!=='%PDF-')return res.status(422).end();
    res.setHeader('Content-Type','application/pdf');
    res.setHeader('Content-Disposition','attachment; filename="chapter.pdf"');
    res.setHeader('Cache-Control','private, no-store');
    res.end(data);
  }catch{res.status(502).end();}
};
