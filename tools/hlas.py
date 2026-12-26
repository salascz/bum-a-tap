# Přirozenější hlas (Supertonic 3, OpenRAIL-M). Model: huggingface.co/Supertone/supertonic-3, stáhnout curl (onnx/, voice_styles/, config.json)
# python tools/hlas.py složka_modelu F5 [id ...]   klipy do /tmp/klipy-HLAS, vše zabalí do hlas-F5.json. S id předělá jen tyto klipy.
import sys,os,json,base64,subprocess,numpy as np,soundfile as sf
from supertonic import TTS
md,v,*only=sys.argv[1:];d=os.path.dirname(os.path.abspath(__file__));o=f'/tmp/klipy-{v}';os.makedirs(o,exist_ok=True)
t=TTS(model_dir=md,auto_download=False);st=t.get_voice_style(v)
SAY=json.load(open(d+'/vyslovnost.json'))  # přepis pro hlas tam, kde pravopis vede k chybné výslovnosti
J=json.load(open(d+'/hlasy.json'))
for k,tx in J.items():
    if only and k not in only:continue
    s=SAY.get(k,tx);s=s if s[-1] in '.?!' else s+'.'
    w,_=t.synthesize(s,voice_style=st,lang='cs',total_steps=10,speed=.92);x=np.asarray(w).ravel().astype('f4')
    a=np.flatnonzero(np.abs(x)>.012);sf.write(f'{o}/{k}.wav',x[max(0,a[0]-1500):a[-1]+4000],t.sample_rate)
    subprocess.run(['ffmpeg','-y','-v','error','-i',f'{o}/{k}.wav','-af','adelay=40,apad=pad_dur=0.12,loudnorm=I=-16:TP=-1.5,aresample=32000','-ar','32000','-ac','1','-b:a','56k',f'{o}/{k}.mp3'],check=True)
json.dump({k:base64.b64encode(open(f'{o}/{k}.mp3','rb').read()).decode() for k in J},open(f'{d}/../hlas-{v}.json','w'))
