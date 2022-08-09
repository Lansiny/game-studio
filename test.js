let length = (1000).toString().length
if (1000 % Math.pow(10, length - 1) === 0) {
  length -= 1
}

console.log(length)
