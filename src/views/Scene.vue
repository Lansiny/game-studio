<template>
  <div>
    <!-- <Box w="200px" label="地图目录"> -->
      <Tree :treeData="treeData" />
    <!-- </Box> -->
  </div>
</template>

<script>
import Tree from '@/components/Tree.vue'
import Box from '@/components/Box.vue'
export default {
  name: 'Scene',
  components: { Tree, Box },
  props: {},
  data() {
    return {
      sceneList: [],
      treeData: {
        label: '',
        list: [
          {
            label: 'A',
            list: [
              {
                label: 'A-1',
              },
              {
                label: 'A-2',
                list: [
                  {
                    label: 'A-2-1',
                  },
                ],
              },
              {
                label: 'A-3',
              },
              {
                label: 'A-4',
                list: [
                  {
                    label: 'A-4-1',
                  },
                  {
                    label: 'A-4-2',
                  },
                  {
                    label: 'A-4-3',
                  },
                ],
              },
            ],
          },
          {
            label: 'B',
            list: [
              {
                label: 'B-1',
              },
            ],
          },
          {
            label: 'C',
            list: [
              {
                label: 'C-1',
              },
              {
                label: 'C-2',
              },
            ],
          },
        ],
      },
    }
  },
  computed: {},
  mounted() {
    this.loadData()
  },
  methods: {
    loadData() {},
    saveData() {},
  },
}
</script>

<style lang="scss" scoped></style>
