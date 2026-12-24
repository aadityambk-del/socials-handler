import {useEffect,useState} from 'react';
import {Dialog,DialogHeader} from '@astryxdesign/core/Dialog';
import {AlertDialog} from '@astryxdesign/core/AlertDialog';
import {TextInput} from '@astryxdesign/core/TextInput';
import {TextArea} from '@astryxdesign/core/TextArea';
import {RadioList,RadioListItem} from '@astryxdesign/core/RadioList';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {Text} from '@astryxdesign/core/Text';
import {Link} from '@astryxdesign/core/Link';

export function YouTubeBar({yt,money}){
 const [leaving,setLeaving]=useState(false);
 if(!yt.on)return <Button variant="ghost" label={money?'Connect YouTube for real earnings':'Connect YouTube'} onClick={()=>yt.connect(false)}/>;
 if(money&&!yt.can.revenue)return <Button label="Allow access to my ad revenue" onClick={()=>yt.connect(true)}/>;
 return <HStack gap={2} align="center" wrap="wrap"><Text>YouTube: <Text weight="semibold">{yt.channel||'connected'}</Text></Text><Button variant="ghost" label="Disconnect" onClick={()=>setLeaving(true)}/>
  <AlertDialog isOpen={leaving} onOpenChange={setLeaving} title="Disconnect YouTube?" description="This removes the saved sign-in from this computer. Your videos stay on YouTube." actionLabel="Disconnect" onAction={()=>{setLeaving(false);yt.disconnect()}}/></HStack>;
}
const GO={private:'Post privately',unlisted:'Post as unlisted',public:'Post publicly'};
export function YouTubeForm({isOpen,close,send,video,text,yt}){
 const [title,setTitle]=useState(''),[about,setAbout]=useState(''),[privacy,setPrivacy]=useState('private'),[kids,setKids]=useState(''),[err,setErr]=useState({}),[from,setFrom]=useState('');
 useEffect(()=>{if(!isOpen)return;setErr({});setKids('');setPrivacy('private');const full=text('yt');if(full!==from){const [a,...rest]=full.split('\n');setFrom(full);setTitle([...a].slice(0,100).join(''));setAbout(rest.join('\n').trim())}},[isOpen]);
 const submit=e=>{
  e.preventDefault();const t=title.trim(),d=about.trim(),x={};
  if(!t)x.title='Add a title.';else if([...t].length>100)x.title='Keep the title to 100 characters.';else if(/[<>]/.test(t))x.title='Remove < and > from the title.';
  if(/[<>]/.test(d))x.about='Remove < and > from the description.';else if(new Blob([d]).size>5000)x.about='Shorten the description.';
  if(!kids)x.kids='Say whether the video is made for kids.';
  setErr(x);if(!Object.keys(x).length)send({title:t,description:d,privacy,madeForKids:kids==='yes'});
 };
 const bad=m=>m?{type:'error',message:m}:undefined;
 return <Dialog isOpen={isOpen} onOpenChange={o=>{if(!o)close()}} purpose="form" width={520} maxHeight="90dvh">
  <form onSubmit={submit} noValidate><VStack gap={4}>
   <DialogHeader title="Post to YouTube" subtitle={`${video?.file.name??'Your video'} will go to ${yt.channel||'your channel'}.`} onOpenChange={close}/>
   <TextInput label="Title" value={title} onChange={setTitle} status={bad(err.title)} width="100%"/>
   <TextArea label="Description" rows={4} value={about} onChange={setAbout} status={bad(err.about)} width="100%"/>
   <RadioList label="Who can see it?" value={privacy} onChange={setPrivacy}><RadioListItem value="private" label="Only me"/><RadioListItem value="unlisted" label="Anyone with the link"/><RadioListItem value="public" label="Everyone"/></RadioList>
   <RadioList label="Is it made for kids?" value={kids} onChange={setKids} orientation="horizontal" status={bad(err.kids)}><RadioListItem value="no" label="No"/><RadioListItem value="yes" label="Yes"/></RadioList>
   <Text type="supporting">By posting, you agree to the <Link href="https://www.youtube.com/t/terms" target="_blank" rel="noopener" hasUnderline>YouTube Terms of Service</Link>.</Text>
   <HStack gap={2} justify="end"><Button variant="ghost" label="Cancel" onClick={close}/><Button variant="primary" type="submit" label={GO[privacy]}/></HStack>
  </VStack></form></Dialog>;
}
