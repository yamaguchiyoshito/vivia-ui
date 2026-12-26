// Only visible-active time; pause resets the timestamp, never the elapsed value.
export function createAmbientClock(initial=0){
  let elapsed=Number.isFinite(initial)?Math.max(0,initial):0,last=null;
  return {
    get seconds(){return elapsed},
    tick(now){
      if(!Number.isFinite(now))return elapsed;
      if(last!==null&&now>=last)elapsed+=(now-last)/1000;
      last=now;
      return elapsed;
    },
    pause(){last=null}
  };
}
