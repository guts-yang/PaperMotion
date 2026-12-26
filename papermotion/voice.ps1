param($folder)
$ErrorActionPreference="Stop"
Add-Type -AssemblyName System.Speech
Add-Type -ReferencedAssemblies ([System.Speech.Synthesis.SpeechSynthesizer].Assembly.Location) -TypeDefinition @"
using System;
using System.IO;
using System.Speech.Synthesis;
public class Voice {
 public static void Export(string root){
 using(var v=new SpeechSynthesizer()){
 v.SelectVoiceByHints(VoiceGender.Female, VoiceAge.NotSet,0,new System.Globalization.CultureInfo("zh-CN"));
 Console.WriteLine(v.Voice.Name);
 v.Rate=0;
 StreamWriter w=null;
 v.SpeakProgress+=(o,e)=>w.WriteLine(e.CharacterPosition+","+e.CharacterCount+","+(long)e.AudioPosition.TotalMilliseconds);
 foreach(string file in Directory.GetFiles(root,"*.txt")){
 string path=Path.ChangeExtension(file,"wav");
 if(File.Exists(path))continue;
 using(w=new StreamWriter(file+".csv")){
 v.SetOutputToWaveFile(path+".tmp",new System.Speech.AudioFormat.SpeechAudioFormatInfo(16000,System.Speech.AudioFormat.AudioBitsPerSample.Sixteen,System.Speech.AudioFormat.AudioChannel.Mono));
 v.Speak(File.ReadAllText(file));
 v.SetOutputToNull();
 }
 File.Move(path+".tmp",path);
 }
 }
 }
}
"@
[Voice]::Export((Resolve-Path $folder).Path)



