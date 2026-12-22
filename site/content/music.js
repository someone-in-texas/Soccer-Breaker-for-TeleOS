(() => {
  const S=globalThis.SB
  const tracks=[
    ['Open Gym',126],['Five Plus Five',130],['Fresh Varnish',132],['Service Entrance',138],
    ['Breakthrough',128],['Diving Board Shadow',122],['Sample Book',134],['Carpet by the Yard',136],
    ['No Running',124],['Underwater Exit',128],['Unclaimed',134],['Spare Key Cut While You Wait',140],
    ['Air on a Gasket',120],['Pipe Dream in E',128],['Side by Side',132],['Other Side of the Glass',132],
    ['Indoor Weather',126],['Open House',118],['Last Elevator',144],['The Long Way Back',148],
    ['Belt Drive',144],['Goal 1.0',138],['Punch In',136],['House Shoes',142],['Out of Calibration',130],
    ['Pass the Pads',120],['Return Match',150],['Ground Rules',134],['One More',150],
    ['Double Click',128],['Embroidered',112],['Full Stop',124],
    ['Warm-up Lap',118],['Double Click · Dusk',98],['Open Gym · Sunday',94],
    ['Return Match · Tape',104],['Pipe Dream · Poolside',90]
  ]
  S.afterHours=[34,35,36,37]
  S.tracks=[null,...tracks.map(([title,bpm],i)=>({title,bpm,id:i+1,
    file:title.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.mp3'}))]
})()
